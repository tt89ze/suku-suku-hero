export function createAssetLoader(groups, readAsset = readLocalAsset) {
  const definitions = new Map();
  const requests = new Map();
  const loaded = new Map();

  for (const group of Object.values(groups)) {
    for (const asset of group) {
      if (definitions.has(asset.id) && definitions.get(asset.id) !== asset) {
        throw new Error(`Asset already registered: ${asset.id}`);
      }
      definitions.set(asset.id, asset);
    }
  }

  function request(asset) {
    if (!requests.has(asset.id)) {
      const pending = Promise.resolve().then(() => readAsset(asset)).then(value => {
        const result = { asset, value };
        loaded.set(asset.id, result);
        return result;
      }).catch(error => {
        // Allow the next visit to retry a resource that was unavailable.
        requests.delete(asset.id);
        return { asset, error };
      });
      requests.set(asset.id, pending);
    }
    return requests.get(asset.id);
  }

  return {
    get(id) { return loaded.get(id)?.value; },
    async load(sceneId, onProgress = () => {}) {
      const group = groups[sceneId] ?? [];
      let completed = 0;
      onProgress(completed, group.length);
      return Promise.all(group.map(async asset => {
        const result = await request(asset);
        onProgress(++completed, group.length);
        return result;
      }));
    },
  };
}

async function readLocalAsset({ type, url }) {
  if (type === 'audio') {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Audio request failed: ${response.status}`);
    const audio = await response.blob();
    if (!audio.type.startsWith('audio/')) throw new Error('Expected a local audio file');
    return audio;
  }

  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

