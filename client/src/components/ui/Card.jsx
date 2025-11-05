import { motion } from 'framer-motion';
import { forwardRef } from 'react';

const Card = forwardRef(({ 
  children, 
  className = '', 
  hover = true, 
  gradient = false,
  glow = false,
  ...props 
}, ref) => {
  const baseClasses = `
    glass-card p-6 transition-all duration-300
    ${hover ? 'hover:scale-[1.02] hover:shadow-xl hover:shadow-primary-500/10 dark:hover:shadow-primary-500/20' : ''}
    ${gradient ? 'bg-gradient-to-br from-white/90 to-blue-50/90 dark:from-slate-800/90 dark:to-blue-900/90' : ''}
    ${glow ? 'ring-1 ring-primary-500/20 dark:ring-primary-400/30' : ''}
    ${className}
  `;

  return (
    <motion.div
      ref={ref}
      className={baseClasses}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      {...props}
    >
      {children}
    </motion.div>
  );
});

Card.displayName = 'Card';

export default Card;