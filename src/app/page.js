"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import Select, { components } from 'react-select';
import { FiSearch } from 'react-icons/fi';

export default function Page() {
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [all, setAll] = useState([]);
  const [visible, setVisible] = useState(10);
  const sentinelRef = useRef(null);
  const [inputValue, setInputValue] = useState("");
  const startsWithFilter = (option, rawInput) => {
    if (!rawInput) return false;
    return option.label.toLowerCase().startsWith(rawInput.toLowerCase());
  };
  // Load JSON
  useEffect(() => {
    fetch("/cochrane_reviews.json")
      .then((r) => r.json())
      .then((data) => {
        if (!Array.isArray(data)) return setAll([]);
        const flat = data.flatMap((group) => {
          const groupTopic = group[0]?.topic ?? "Unknown";
          return group.map((r) => ({ ...r, topicGroup: groupTopic }));
        });
        setAll(flat);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!sentinelRef.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisible((v) => Math.min(v + 10, filtered.length));
        }
      },
      { rootMargin: "300px 0px" }
    );
    io.observe(sentinelRef.current);
    return () => io.disconnect();
  }, [all.length]);

  // Build topic options
  const topicOptions = useMemo(() => {
    const topics = new Set(all.map((r) => r.topic));
    return [...topics].map((t) => ({ value: t, label: t }));
  }, [all]);

  // Filter based on selected topics
  const filtered = useMemo(() => {
    if (selectedTopics.length === 0) return all;
    const topicSet = new Set(selectedTopics.map((t) => t.value));
    return all.filter((r) => topicSet.has(r.topic));
  }, [all, selectedTopics]);

  const items = filtered.slice(0, visible);
  const SearchIcon = (props) => (
    <components.DropdownIndicator {...props}>
      <FiSearch color="#962d91" size={18} />
    </components.DropdownIndicator>
  );
  return (
    <main style={{ maxWidth: 860, margin: "40px auto", padding: "0 20px" }}>
      <div style={{
        display: 'flex',
        justifyContent: 'flex-end',   // pushes content to the right
        paddingRight: '1rem'          // optional spacing from the edge
      }}>
        <div style={{ width: '250px' }}> {/* set desired width */}
      <Select
        options={topicOptions}
        value={selectedTopics}
        onChange={setSelectedTopics}
        isMulti
        placeholder="Search topics..."
        inputValue={inputValue}
        onInputChange={(val) => setInputValue(val)}
        menuIsOpen={inputValue.length > 0}
        filterOption={startsWithFilter}
        components={{ DropdownIndicator: SearchIcon }}
        styles={{
          control: (base, state) => ({
            ...base,
            borderColor: '#962d91',
            boxShadow: state.isFocused ? '0 0 0 1px #962d91' : 'none',
            '&:hover': {
              borderColor: '#962d91',
            },
          }),
          dropdownIndicator: (base) => ({
            ...base,
            padding: '0 8px',
          }),
          menu: (base) => ({
            ...base,
            zIndex: 9999,
          }),
        }}
      />
      </div>
      </div>

      {/* Selected tags */}
      {selectedTopics.length > 0 && (
        <div style={{ margin: "12px 0" }}>
          <span style={{ fontWeight: 600, marginRight: 8 }}>Topics:</span>
          {selectedTopics.map((t) => (
            <span
              key={t.value}
              style={{
                display: "inline-flex",
                alignItems: "center",
                background: "#962d91",
                color: "white",
                borderRadius: "20px",
                padding: "4px 10px",
                marginRight: "6px",
                fontSize: 13,
              }}
            >
              {t.label}
              <button
                onClick={() =>
                  setSelectedTopics(
                    selectedTopics.filter((s) => s.value !== t.value)
                  )
                }
                style={{
                  marginLeft: 6,
                  background: "transparent",
                  border: "none",
                  color: "white",
                  cursor: "pointer",
                  fontWeight: "bold",
                }}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Count summary */}
      <div style={{ margin: "12px 0", fontWeight: 500 }}>
        {/* {filtered.length} Cochrane Reviews */}
        {selectedTopics.length > 0 && (
          <>
            {filtered.length} matching{" "}
            {selectedTopics.map((t) => t.label).join(", ")} in Cochrane Topic
          </>
        )}
      </div>

      <h1>Cochrane Library Reviews</h1>

      {/* Results */}
      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {items.map((r, i) => (
          <li
            key={r.url + i}
            style={{
              borderLeft: "4px solid #962d91",
              paddingLeft: 16,
              paddingBottom: 12,
              borderBottom: "1px solid #e5e7eb",
              marginBottom: 18,
            }}
          >
            <a
              href={r.url}
              target="_blank"
              rel="noreferrer"
              style={{
                fontWeight: 600,
                fontSize: 18,
                color: "#0f172a",
                textDecoration: "none",
              }}
            >
              {r.title}
            </a>
            <p style={{ margin: "6px 0", color: "#475569" }}>{r.author}</p>
            <p style={{ margin: 0, color: "#962d91", fontWeight: 500 }}>
              {r.date}
            </p>
          </li>
        ))}
      </ul>

      {/* Infinite scroll sentinel */}
      <div
        ref={sentinelRef}
        style={{ textAlign: "center", padding: 16, color: "#64748b" }}
      >
        {visible < filtered.length
          ? "Loading more…"
          : filtered.length
          ? "• End of list •"
          : "Loading…"}
      </div>
    </main>
  );
}
