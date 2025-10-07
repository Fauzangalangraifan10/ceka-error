import { openDB } from 'idb';

const DATABASE_NAME = 'story-app-db';
const DATABASE_VERSION = 2; // NAIKKAN VERSI
const STORY_OUTBOX_STORE = 'story-outbox';
const SAVED_STORIES_STORE = 'saved-stories'; // Object store baru

const dbPromise = openDB(DATABASE_NAME, DATABASE_VERSION, {
  upgrade(database) {
    if (!database.objectStoreNames.contains(STORY_OUTBOX_STORE)) {
      database.createObjectStore(STORY_OUTBOX_STORE, { keyPath: 'id', autoIncrement: true });
    }
    if (!database.objectStoreNames.contains(SAVED_STORIES_STORE)) {
      database.createObjectStore(SAVED_STORIES_STORE, { keyPath: 'id' });
    }
  },
});

const IndexedDBHelper = {
  // Metode untuk outbox
  async getAllFromOutbox() { return (await dbPromise).getAll(STORY_OUTBOX_STORE); },
  async putInOutbox(story) { return (await dbPromise).put(STORY_OUTBOX_STORE, story); },
  async deleteFromOutbox(id) { return (await dbPromise).delete(STORY_OUTBOX_STORE, id); },

  // Metode baru untuk saved stories
  async getSavedStories() {
    return (await dbPromise).getAll(SAVED_STORIES_STORE);
  },
  async saveStory(story) {
    return (await dbPromise).put(SAVED_STORIES_STORE, story);
  },
  async getSavedStory(id) {
    return (await dbPromise).get(SAVED_STORIES_STORE, id);
  },
  async deleteSavedStory(id) {
    return (await dbPromise).delete(SAVED_STORIES_STORE, id);
  },
};

export default IndexedDBHelper;