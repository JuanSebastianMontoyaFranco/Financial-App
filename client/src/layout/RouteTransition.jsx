import PropTypes from 'prop-types';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';

import Box from '@mui/material/Box';

const routeVariants = {
  initial: {
    opacity: 0
  },
  animate: {
    opacity: 1,
    transition: {
      duration: 0.2,
      ease: 'easeOut'
    }
  },
  exit: {
    opacity: 0,
    transition: {
      duration: 0.12,
      ease: 'easeIn'
    }
  }
};

export default function RouteTransition({ children, sx }) {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Box
        key={location.pathname}
        component={motion.div}
        variants={routeVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        sx={{ width: '100%', ...sx }}
      >
        {children}
      </Box>
    </AnimatePresence>
  );
}

RouteTransition.propTypes = {
  children: PropTypes.node.isRequired,
  sx: PropTypes.any
};
