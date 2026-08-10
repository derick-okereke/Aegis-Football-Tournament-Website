const fs = require('fs');

try {
  const data = fs.readFileSync('c:/Users/craft/Documents/AEGIS/aegis-tournament/public/models/trophy.glb');
  console.log('GLB size:', data.length);
  // Let's parse GLB header
  const magic = data.readUInt32LE(0);
  const version = data.readUInt32LE(4);
  const length = data.readUInt32LE(8);
  console.log('Magic:', magic.toString(16), 'Version:', version, 'Length:', length);
  
  // JSON chunk is next
  const chunkLength = data.readUInt32LE(12);
  const chunkType = data.readUInt32LE(16);
  console.log('Chunk length:', chunkLength, 'Chunk type:', chunkType.toString(16));
  
  if (chunkType === 0x4e4f534a) { // JSON
    const jsonStr = data.toString('utf8', 20, 20 + chunkLength);
    const gltf = JSON.parse(jsonStr);
    console.log('Nodes count:', gltf.nodes ? gltf.nodes.length : 0);
    console.log('Meshes count:', gltf.meshes ? gltf.meshes.length : 0);
    console.log('Materials count:', gltf.materials ? gltf.materials.length : 0);
    if (gltf.materials) {
      console.log('Materials:', gltf.materials.map(m => m.name));
    }
    if (gltf.nodes) {
      console.log('Nodes:', gltf.nodes.map(n => n.name));
    }
    if (gltf.meshes) {
      console.log('Meshes:', gltf.meshes.map(m => m.name));
    }
  }
} catch (e) {
  console.error(e);
}
