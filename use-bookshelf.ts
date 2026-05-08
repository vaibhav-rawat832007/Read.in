import { useState, useEffect, useCallback } from "react";

export type ReadingStatus = "want-to-read" | "reading" | "finished";

export interface ShelfBook {
  id: string;
  title: string;
  author: string;
  coverUrl?: string | null;
  year?: number | null;
  status: ReadingStatus;
  addedAt: number;
}

const STORAGE_KEY = "ai-bookshelf-shelf";

function load(): ShelfBook[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ShelfBook[]) : [];
  } catch {
    return [];
  }
}

function save(books: ShelfBook[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  } catch {
    // ignore
  }
}

export function useBookshelf() {
  const [shelf, setShelf] = useState<ShelfBook[]>(() => load());

  useEffect(() => {
    save(shelf);
  }, [shelf]);

  const addBook = useCallback(
    (
      book: Omit<ShelfBook, "status" | "addedAt">,
      status: ReadingStatus = "want-to-read"
    ) => {
      setShelf((prev) => {
        if (prev.find((b) => b.id === book.id)) return prev;
        return [
          ...prev,
          { ...book, status, addedAt: Date.now() },
        ];
      });
    },
    []
  );

  const removeBook = useCallback((id: string) => {
    setShelf((prev) => prev.filter((b) => b.id !== id));
  }, []);

  const updateStatus = useCallback((id: string, status: ReadingStatus) => {
    setShelf((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status } : b))
    );
  }, []);

  const isOnShelf = useCallback(
    (id: string) => shelf.some((b) => b.id === id),
    [shelf]
  );

  const getStatus = useCallback(
    (id: string): ReadingStatus | null =>
      shelf.find((b) => b.id === id)?.status ?? null,
    [shelf]
  );

  return { shelf, addBook, removeBook, updateStatus, isOnShelf, getStatus };
}
