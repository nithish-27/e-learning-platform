// Motion conventions: short, small, eased out. <MotionConfig reducedMotion="user"> wraps the app.
import { motion, MotionGlobalConfig } from 'motion/react';

const EASE = [0.22, 1, 0.36, 1];

// One entrance. `order` staggers siblings, capped so long lists do not lag.
export function Reveal({ order = 0, as = 'div', children, ...props }) {
  const Tag = motion[as];
  return (
    <Tag
      // With animations skipped, start visible: there is no frame spent at opacity 0.
      initial={MotionGlobalConfig.skipAnimations ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: EASE, delay: Math.min(order, 8) * 0.04 }}
      {...props}
    >
      {children}
    </Tag>
  );
}
