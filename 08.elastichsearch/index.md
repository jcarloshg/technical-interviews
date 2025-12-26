# How does Elasticsearch store data?

### 1. The Logical to Physical Hierarchy

Elasticsearch uses a tiered architecture to manage data across a cluster:

- **Index:** A logical namespace (like a "Table") that groups documents.
- **Shard:** The physical "engine" (a Lucene instance). An index is split into shards to distribute data across multiple nodes.
- **Segment:** Inside each shard, data is stored in **immutable** files called segments.

### 2. The Inverted Index (The "Heart")

This is why Elasticsearch is so fast. When you index a document, Elasticsearch doesn't just "save" it; it performs **Text Analysis**.

1. **Tokenization:** Breaks the text into individual words (tokens).
2. **Normalization:** Converts tokens to lowercase, removes punctuation, and strips "stop words" (e.g., "the", "and").
3. **The Result:** A mapping of every unique word to the list of Document IDs where it appears.

> **Analogy:** Instead of reading the whole book to find a word (Table Scan), you go to the **Index** at the back of the book to see exactly which pages contain that word.

---

### 3. The Write Path (How data hits the disk)

Because disk I/O is slow, Elasticsearch uses a sophisticated buffering strategy:

1. **Memory Buffer:** New documents are first written to an in-memory buffer.
2. **Translog (Transaction Log):** Simultaneously, the operation is appended to a log on disk for crash recovery (similar to a WAL in SQL).
3. **Refresh (Near Real-Time):** Every second, the memory buffer is "refreshed" into a new **Segment** in the filesystem cache. At this point, the data becomes **searchable**.
4. **Flush (Commit):** Periodically, segments are permanently `fsync`'ed to disk, and the Translog is cleared.

### 4. Segment Merging (Optimization)

Since segments are **immutable**, you cannot "update" a file. When you update a document:

- The old version is marked as **deleted**.
- The new version is written to a new segment.
- **Background Merges:** Elasticsearch periodically merges small segments into larger ones and physically removes the documents marked as deleted to save space and speed up searches.

---

### Summary Table: Elasticsearch Storage Components

| Component            | Responsibility         | Performance Impact                                             |
| -------------------- | ---------------------- | -------------------------------------------------------------- |
| **Translog**         | Durability & Recovery  | Prevents data loss during crashes.                             |
| **In-Memory Buffer** | Fast Ingestion         | Collects data before creating segments.                        |
| **Filesystem Cache** | Search Speed           | Most searches happen in RAM, not on raw disk.                  |
| **Segments**         | Immutable Data Storage | Multiple small segments slow down search; merges keep it fast. |

# When would you choose Elasticsearch vs a relational DB?

## 1. When to Choose Elasticsearch

Elasticsearch is a specialized **Search Engine** built on Apache Lucene. You choose it when "searching" is the primary value proposition of your feature.

- **Full-Text Search:** When you need "Google-like" capabilities—fuzzy matching (typo tolerance), stemming (searching "running" finds "run"), and relevance scoring.
- **Massive Scale & Speed:** When you have millions or billions of rows. Because of its **Inverted Index** architecture, searching 100 million documents in Elasticsearch often takes milliseconds, while a `LIKE` query in SQL would take minutes.
- **Aggregations (Real-time Analytics):** When you need to slice and dice data instantly. For example, an e-commerce sidebar that shows "Count of shoes by brand, color, and size" for a search result.
- **Unstructured/Semi-structured Data:** When your data doesn't have a rigid schema (e.g., log files, JSON blobs with varying fields).

## 2. When to Choose a Relational DB (PostgreSQL/MySQL)

An RDBMS is a **Transactional Store**. You choose it when data correctness and relationships are non-negotiable.

- **ACID Compliance:** For financial transactions or order processing where "all or nothing" updates are critical. Elasticsearch is "eventually consistent" and lacks robust multi-document transactions.
- **Complex Relationships (JOINs):** When your data is highly normalized (e.g., Users → Orders → OrderItems → Products). Elasticsearch is "document-oriented"; performing "joins" across indices is slow and discouraged.
- **Frequent Updates:** RDBMS handles frequent row updates efficiently. In Elasticsearch, updating a document actually deletes the old one and indexes a new one, which is resource-heavy.
- **Data Integrity:** When you need strict schema enforcement and foreign key constraints to prevent orphaned data.

# 3. Comparison Summary

| Feature              | Relational DB (SQL)               | Elasticsearch                            |
| -------------------- | --------------------------------- | ---------------------------------------- |
| **Primary Use Case** | Transactions / System of Record   | Search / Analytics / Logs                |
| **Search Logic**     | Exact matches / Range queries     | **Fuzzy / Relevance Scoring**            |
| **Performance**      | Slower on large text/unstructured | **Ultra-fast** for search & aggregations |
| **Data Structure**   | Tables (Rows/Columns)             | **Documents (JSON)**                     |
| **Scaling**          | Often Vertical (Bigger server)    | **Horizontal** (Add more nodes)          |
| **Integrity**        | ACID compliant                    | Eventually consistent                    |
