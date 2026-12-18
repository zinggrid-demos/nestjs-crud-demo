import { randomBytes } from 'crypto';

type Doc = { _id: string; name?: string; age?: number };

/**
 * In-memory stand-in for the mongoose User model, covering only the calls
 * UsersService makes. Lets tests run without a MongoDB instance.
 * Use `FakeUserModel.reset()` between tests.
 */
export class FakeUserModel {
  static docs: Doc[] = [];

  static reset(seed: Doc[] = []) {
    FakeUserModel.docs = seed.map((d) => ({ ...d }));
  }

  private doc: Doc;

  constructor(dto: Omit<Doc, '_id'>) {
    this.doc = { _id: randomBytes(12).toString('hex'), ...dto };
  }

  async save(): Promise<Doc> {
    FakeUserModel.docs.push(this.doc);
    return { ...this.doc };
  }

  static find() {
    return exec(() => FakeUserModel.docs.map((d) => ({ ...d })));
  }

  static findOne(filter: { _id: string }) {
    return exec(() =>
      copy(FakeUserModel.docs.find((d) => d._id === filter._id)),
    );
  }

  // Like mongoose, returns the document as it was BEFORE the update.
  static findByIdAndUpdate(id: string, update: Partial<Doc>) {
    return exec(() => {
      const found = FakeUserModel.docs.find((d) => d._id === id);
      if (!found) return null;
      const before = { ...found };
      Object.assign(found, update);
      return before;
    });
  }

  // The service passes `{ _id }`; real mongoose accepts a plain id too.
  static findByIdAndDelete(id: string | { _id: string }) {
    return exec(() => {
      const key = typeof id === 'string' ? id : id._id;
      const i = FakeUserModel.docs.findIndex((d) => d._id === key);
      return i === -1 ? null : { ...FakeUserModel.docs.splice(i, 1)[0] };
    });
  }
}

const copy = (d?: Doc) => (d ? { ...d } : null);
const exec = <T>(fn: () => T) => ({ exec: async () => fn() });
