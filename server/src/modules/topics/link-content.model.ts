import { model, Schema } from 'mongoose';

/** One part of a linked page or video. Its title is also the title of a subtopic. */
export interface LinkSection {
  readonly title: string;
  readonly text: string;
}

export interface LinkContentRecord {
  topicId: string;
  sections: LinkSection[];
}

export const linkSectionSchema = new Schema<LinkSection>(
  {
    title: { type: String, required: true },
    text: { type: String, required: true },
  },
  { _id: false },
);

const linkContentSchema = new Schema<LinkContentRecord>({
  topicId: { type: String, required: true, unique: true },
  sections: { type: [linkSectionSchema], required: true },
});

export const LinkContentModel = model<LinkContentRecord>(
  'LinkContent',
  linkContentSchema,
  'linkContents',
);
