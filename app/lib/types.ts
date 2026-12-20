export type Usage = {
  inputTokens: number;
  outputTokens: number;
  cacheReadInputTokens?: number;
  cacheCreationInputTokens?: number;
};

export type Topic = { id: string; name: string; icon: string; description: string };

export type ChannelType = "youtube" | "rss" | "newsletter" | "x" | "github-releases" | "changelog";

export type Channel = {
  id: string;
  entityId: string;
  type: ChannelType;
  label: string;
  url: string;
  feedUrl?: string;
  health: { lastOk: string; consecutiveFailures: number; avgNewPerFetch: number };
};

export type Entity = {
  id: string;
  name: string;
  kind: "person" | "org";
  aliases: string[];
  topics: string[];
  color: string;
  stats: { surfaced: number; opened: number; insights: number; sentToDmemory: number };
};

export type ItemKind = "video" | "post" | "release" | "social-preview" | "newsletter";

export type Item = {
  id: string;
  channelId: string;
  entityId: string;
  url: string;
  title: string;
  publishedAt: string;
  kind: ItemKind;
  tags: string[];
  durationMin?: number;
  insight?: Insight;
};

export type Insight = {
  whatsNew: string;
  whyItMatters: string;
  pointer: { url: string; timestamp?: string; section?: string };
  basis: "transcript" | "metadata" | "content";
};

export type ParsedQuery = {
  entities: string[];
  subject: string;
  window: string;
  unknown?: string;
};

export type Query = {
  id: string;
  text: string;
  parsed: ParsedQuery;
  runId: string;
  createdAt: string;
};

export type Role = "parse" | "discover" | "fetch" | "filter" | "insights" | "transcribe";

export type TaskStatus = "queued" | "running" | "done" | "cancelled";

export type Task = {
  id: string;
  label: string;
  status: TaskStatus;
  progress: number;
  targetTokens: number;
  usage: Usage;
  costUsd: number;
  durationMs: number;
};

export type StepStatus = "pending" | "gated" | "running" | "done" | "cancelled";

export type Step = {
  name: string;
  role: Role;
  model: string;
  kind: "agent" | "code";
  status: StepStatus;
  estimateTokens: number;
  tasks: Task[];
};

export type RunStatus = "gated" | "running" | "paused" | "budget-paused" | "done" | "cancelled";

export type RunLog = { at: number; text: string; tone?: "info" | "warn" | "ok" };

export type Run = {
  id: string;
  kind: "query" | "discover" | "fetch";
  title: string;
  queryId?: string;
  mode: "step" | "autopilot";
  budgetTokens?: number;
  concurrency: number;
  status: RunStatus;
  current: number;
  steps: Step[];
  log: RunLog[];
  startedAt: number;
};
