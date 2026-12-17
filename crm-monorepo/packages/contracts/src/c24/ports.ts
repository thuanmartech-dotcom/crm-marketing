import type {
  EnqueueInternalNotificationDispatchInput,
  EnqueueInternalNotificationDispatchOutput,
  EnqueueQueueLaneTaskInput,
  EnqueueQueueLaneTaskOutput,
  ExecuteDryRunAndCommitBulkCommandInput,
  ExecuteDryRunAndCommitBulkCommandOutput,
  QueryOrInvalidatePermissionCacheInput,
  QueryOrInvalidatePermissionCacheOutput,
} from './schemas.js';

/**
 * Public Port Interface for M24 (CONTRACT-M24-PRODUCTIVITY-SCALE-v1.0).
 */
export interface C24ProductivityCacheQueuePort {
  executeDryRunAndCommitBulkCommand(
    input: ExecuteDryRunAndCommitBulkCommandInput,
  ): Promise<ExecuteDryRunAndCommitBulkCommandOutput>;

  enqueueInternalNotificationDispatch(
    input: EnqueueInternalNotificationDispatchInput,
  ): Promise<EnqueueInternalNotificationDispatchOutput>;

  queryOrInvalidatePermissionCache(
    input: QueryOrInvalidatePermissionCacheInput,
  ): Promise<QueryOrInvalidatePermissionCacheOutput>;

  enqueueQueueLaneTask(
    input: EnqueueQueueLaneTaskInput,
  ): Promise<EnqueueQueueLaneTaskOutput>;
}
