// Bounded per-connection message budgets. Monotonic time; no timers or unbounded maps.
export const MAX_ACTIVE_ROOMS=16;
export class MessageBudget {
  constructor(now=()=>performance.now()) { this.now=now; this.buckets={input:{tokens:60,capacity:60,rate:40,at:now()},action:{tokens:24,capacity:24,rate:12,at:now()}}; }
  allow(kind) {
    const b=this.buckets[kind]; if(!b)return false;
    const now=this.now(); if(!Number.isFinite(now))return false;
    const elapsed=Math.max(0,now-b.at); b.at=Math.max(b.at,now);
    b.tokens=Math.min(b.capacity,b.tokens+elapsed*b.rate/1000);
    if(b.tokens<1)return false; b.tokens--;return true;
  }
}
