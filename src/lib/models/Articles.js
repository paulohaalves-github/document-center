export class Article {
    constructor({ id, title, content, author, category, tags, created_at, updated_at }) {
      this.id = id;
      this.title = title;
      this.content = content;
      this.author = author || '';
      this.category = category || '';
      this.tags = tags ? tags.split(',') : [];
      this.created_at = created_at;
      this.updated_at = updated_at;
    }
  }