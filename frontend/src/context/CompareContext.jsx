import React, { createContext, useContext, useState } from "react";

const CompareContext = createContext(null);

export function CompareProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("dcg_compare") || "[]");
    } catch {
      return [];
    }
  });

  const persist = (next) => {
    setItems(next);
    localStorage.setItem("dcg_compare", JSON.stringify(next));
  };

  const toggleCompare = (listing) => {
    const exists = items.some((i) => i.id === listing.id);
    if (exists) {
      persist(items.filter((i) => i.id !== listing.id));
      return false;
    }
    if (items.length >= 4) {
      return "limit";
    }
    persist([...items, listing]);
    return true;
  };

  const removeCompare = (id) => persist(items.filter((i) => i.id !== id));
  const clearCompare = () => persist([]);
  const isCompared = (id) => items.some((i) => i.id === id);

  return (
    <CompareContext.Provider
      value={{ items, toggleCompare, removeCompare, clearCompare, isCompared }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  return useContext(CompareContext);
}

