export type Severity = 'blocker' | 'critical' | 'normal' | 'minor' | 'trivial';

export interface Link {
  name?: string;
  url?: string;
  type?: string;
}

export type TestMetadataOptions = {
  // ===== Core hierarchy =====
  epic?: string;
  feature?: string;
  story?: string | string[];
  severity?: Severity;

  // ===== Ownership =====
  owner?: string;
  component?: string;

  // ===== Classification =====
  tags?: string[];

  // ===== External references =====
  issues?: Array<{ id: string; url?: string }>;
  tmsLinks?: Array<{ id: string; url?: string }>;

  // ===== Optional =====
  description?: string;
};
