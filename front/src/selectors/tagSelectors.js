// Selecteurs pures sur le state du useTagsStore.

export function selectTags(state) {
  return state.tags;
}

export function selectTagById(state, id) {
  return state.tags.find((tag) => tag.id === id) ?? null;
}

export function selectTagNames(state) {
  return state.tags.map((tag) => tag.name);
}