import { defineConfig } from 'vite';
import { resolve } from 'path';

const page = (path) => resolve(__dirname, path);

export default defineConfig({
  // every page is its own file, so an unknown address is a real 404
  appType: 'mpa',
  build: {
    rollupOptions: {
      input: {
        main: page('index.html'),
        experience: page('experience/index.html'),
        pocketWinter: page('pocket-winter/index.html'),
        pocketWinterMac: page('pocket-winter-mac/index.html'),
        yearTrace: page('year-trace/index.html'),
        buffquant: page('buffquant/index.html'),
        gpuFlowSolver: page('gpu-flow-solver/index.html'),
        particleSimulations: page('particle-simulations/index.html'),
        eulerSolver: page('euler-solver/index.html'),
        bitcoinConsensusProof: page('bitcoin-consensus-proof/index.html'),
        turkeyVisited: page('turkey-visited/index.html'),
        blog: page('blog-post.html'),
        fluid: page('play/fluid.html'),
      },
    },
  },
  server: {
    open: true,
  },
});
