export type StorySource = {
  id: string;
  title: string;
  author: string;
  url: string;
  license: string;
  usedIn: string[];
};

// H2 fills this list after checking each historical claim and image license.
export const SOURCES: StorySource[] = [];
export const SOURCE_PLACEHOLDER = '[CHƯA CÓ NỘI DUNG]';
