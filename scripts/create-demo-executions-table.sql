-- Create demo_executions table for tracking OpenVerb demo usage
CREATE TABLE IF NOT EXISTS demo_executions (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  session_id TEXT NOT NULL,
  user_command TEXT NOT NULL,
  provider TEXT NOT NULL,
  actions JSONB NOT NULL,
  execution_results JSONB,
  status TEXT NOT NULL DEFAULT 'success',
  error TEXT,
  execution_time_ms INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_agent TEXT,
  ip_address TEXT
);

-- Create indexes for common queries
CREATE INDEX IF NOT EXISTS idx_demo_executions_session_id ON demo_executions(session_id);
CREATE INDEX IF NOT EXISTS idx_demo_executions_created_at ON demo_executions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_demo_executions_provider ON demo_executions(provider);
CREATE INDEX IF NOT EXISTS idx_demo_executions_status ON demo_executions(status);

-- Create a view for analytics
CREATE OR REPLACE VIEW demo_execution_stats AS
SELECT 
  DATE(created_at) as date,
  provider,
  status,
  COUNT(*) as execution_count,
  AVG(execution_time_ms) as avg_execution_time_ms
FROM demo_executions
GROUP BY DATE(created_at), provider, status
ORDER BY date DESC;
