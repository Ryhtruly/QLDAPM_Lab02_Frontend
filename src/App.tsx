import { useEffect, useState } from "react";
import { api } from "./api";

interface Book {
  _id: string;
  title: string;
  author: string;
  genre: string;
  readAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface ApiResponse {
  items: Book[];
  total: number;
  page: number;
  pages: number;
}

export default function App() {
  const [items, setItems] = useState<Book[]>([]);
  const [page, setPage] = useState<number>(1);
  const [pages, setPages] = useState<number>(1);
  const [genre, setGenre] = useState<string>("");
  const [form, setForm] = useState({ title: "", author: "", genre: "", readAt: "" });

  async function load(p = 1) {
    const params: Record<string, any> = { page: p, limit: 5 };
    if (genre) params.genre = genre;
    const { data } = await api.get<ApiResponse>("/books", { params });
    setItems(data.items);
    setPage(data.page);
    setPages(data.pages);
  }

  useEffect(() => {
    load(1);
  }, [genre]);

  async function addBook(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.author.trim() || !form.genre.trim()) return;
    const payload: Record<string, any> = { ...form };
    if (!payload.readAt) delete payload.readAt;
    await api.post("/books", payload);
    setForm({ title: "", author: "", genre: "", readAt: "" });
    load(page);
  }

  async function remove(id: string) {
    await api.delete(`/books/${id}`);
    load(page);
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-3xl mx-auto space-y-4">
        <h1 className="text-2xl font-bold">BookShelf</h1>

        {/* Form thêm sách */}
        <form onSubmit={addBook} className="grid grid-cols-5 gap-2">
          <input
            className="border rounded px-2 py-1 col-span-1"
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          />
          <input
            className="border rounded px-2 py-1 col-span-1"
            placeholder="Author"
            value={form.author}
            onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))}
          />
          <input
            className="border rounded px-2 py-1 col-span-1"
            placeholder="Genre"
            value={form.genre}
            onChange={(e) => setForm((f) => ({ ...f, genre: e.target.value }))}
          />
          <input
            type="date"
            className="border rounded px-2 py-1 col-span-1"
            value={form.readAt}
            onChange={(e) => setForm((f) => ({ ...f, readAt: e.target.value }))}
          />
          <button className="col-span-1 rounded bg-black text-white px-3">
            Add
          </button>
        </form>

        {/* Filter */}
        <div className="flex items-center gap-2">
          <span className="text-sm">Filter genre:</span>
          <input
            className="border rounded px-2 py-1"
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            placeholder="Programming..."
          />
        </div>

        {/* Danh sách */}
        <ul className="divide-y bg-white rounded shadow">
          {items.map((b) => (
            <li key={b._id} className="p-3 flex items-center justify-between">
              <div className="flex-1">
                <div className="font-medium">{b.title}</div>
                <div className="text-sm text-slate-500">
                  {b.author} • {b.genre}{" "}
                  {b.readAt ? `• ${new Date(b.readAt).toLocaleDateString()}` : ""}
                </div>
              </div>
              <button className="px-2 py-1 border rounded" onClick={() => remove(b._id)}>
                Delete
              </button>
            </li>
          ))}
          {!items.length && <li className="p-3 text-slate-500">No books</li>}
        </ul>

        {/* Phân trang */}
        <div className="flex justify-between items-center">
          <button
            disabled={page <= 1}
            onClick={() => { const p = page - 1; setPage(p); load(p); }}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Prev
          </button>
          <span className="text-sm">Page {page} / {pages}</span>
          <button
            disabled={page >= pages}
            onClick={() => { const p = page + 1; setPage(p); load(p); }}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
