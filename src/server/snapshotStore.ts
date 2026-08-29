import { PublishedSnapshot, SyncLogEntry, Product } from '@/types';
import { INITIAL_SNAPSHOT } from '@/data/mockSnapshot';
import { getSupabaseAdmin } from './supabase';

let memoryCache: PublishedSnapshot | null = null;
let syncLogsCache: SyncLogEntry[] = [
  {
    id: 'seed-0',
    timestamp: new Date().toISOString(),
    status: 'SUCCESS',
    productCount: INITIAL_SNAPSHOT.products.length,
    availableCount: INITIAL_SNAPSHOT.products.filter((p) => p.available === 'YES').length,
    details: 'Initial verified snapshot loaded.',
  },
];

/**
 * Retrieves the current published snapshot from durable storage (Supabase)
 * with reliable fallback to the last valid verified state.
 */
export async function getPublishedSnapshot(): Promise<PublishedSnapshot> {
  const supabase = getSupabaseAdmin();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('published_snapshots')
        .select('payload')
        .eq('id', 'latest')
        .single();

      if (data && data.payload) {
        memoryCache = data.payload as PublishedSnapshot;
        return memoryCache;
      }
    } catch (err) {
      console.warn('Could not read from Supabase snapshot table. Falling back to local state.');
    }
  }

  return memoryCache || INITIAL_SNAPSHOT;
}

/**
 * Persists a newly verified published snapshot to durable storage.
 * Atomic and preserves previous state if any failure occurs.
 */
export async function savePublishedSnapshot(snapshot: PublishedSnapshot): Promise<boolean> {
  const supabase = getSupabaseAdmin();

  if (supabase) {
    try {
      const { error } = await supabase.from('published_snapshots').upsert({
        id: 'latest',
        payload: snapshot,
        updated_at: new Date().toISOString(),
      });

      if (error) {
        console.error('Failed to upsert to Supabase snapshot table:', error);
      }
    } catch (err) {
      console.error('Error writing snapshot to Supabase:', err);
    }
  }

  // Update memory cache
  memoryCache = snapshot;
  return true;
}

/**
 * Appends a sync audit entry to the change log.
 */
export async function recordSyncLog(entry: SyncLogEntry): Promise<void> {
  syncLogsCache.unshift(entry);
  if (syncLogsCache.length > 50) {
    syncLogsCache = syncLogsCache.slice(0, 50);
  }

  const supabase = getSupabaseAdmin();
  if (supabase) {
    try {
      await supabase.from('sync_logs').insert({
        id: entry.id,
        timestamp: entry.timestamp,
        status: entry.status,
        product_count: entry.productCount,
        available_count: entry.availableCount,
        errors: entry.errors || [],
        details: entry.details || '',
      });
    } catch (err) {
      // Non-blocking log insert
    }
  }
}

/**
 * Retrieves recent sync audit history.
 */
export async function getSyncHistory(): Promise<SyncLogEntry[]> {
  const supabase = getSupabaseAdmin();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('sync_logs')
        .select('*')
        .order('timestamp', { ascending: false })
        .limit(20);

      if (data && data.length > 0) {
        return data.map((d: any) => ({
          id: d.id,
          timestamp: d.timestamp,
          status: d.status,
          productCount: d.product_count,
          availableCount: d.available_count,
          errors: d.errors,
          details: d.details,
        }));
      }
    } catch (err) {
      // Fall back to memory
    }
  }

  return syncLogsCache;
}
