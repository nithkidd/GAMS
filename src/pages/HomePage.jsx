import React from 'react';
import { motion } from 'framer-motion';
import Carousel from '../components/Carousel';
import Section from '../components/Section';

export default function HomePage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1, delay: 0.2 }}
    >
      <Carousel />
      <Section />
    </motion.div>
  );
}
