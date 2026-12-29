// Generate the seed data off the UI thread. The exact same functions provide
// the synchronous fallback for browsers that disallow blob workers.
import {relief,grains} from './sand-data.js'
const {height,seed}=relief()
const {normal,orm,image,n}=grains()
self.postMessage({height,seed,normal,orm,image,n},[height.buffer,normal.buffer,orm.buffer,image.buffer])
