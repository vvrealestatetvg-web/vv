import React from 'react';
import { MotionConfig } from 'motion/react';
import { AppRouter } from './routes/AppRouter';

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <AppRouter />
    </MotionConfig>
  );
};

export default App;
