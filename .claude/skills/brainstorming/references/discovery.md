# Discovery — mục trong research.md

Sections added to the task's `research.md`. `research.md` is an input to the decision. It does not hold the final decision (R-092).

````md
## Bức tranh tổng quan

```mermaid
flowchart LR
  u(["Người dùng · vai"]) -->|"việc"| s["Hệ thống đang bàn"]
  s -->|"việc"| x["Hệ liên quan"]:::ext
  classDef ext stroke-dasharray: 5 5
```

## Luồng nghiệp vụ chính

1. <bước> — <vai làm> — <hệ nào>

## Scope sơ bộ

- Trong: <…>
- Ngoài: <…>

## Giả định

- **[Giả định]** <…>

## Câu hỏi mở

| # | Câu hỏi | Chặn? | Hỏi ai (vai) |
|---|---|---|---|

## Phương án

### A · <tên> (đề xuất)

<cách làm, 2–3 câu> · Được: <…> · Mất: <…>

### B · <tên>

<cách làm, 2–3 câu> · Được: <…> · Mất: <…>
````

- The overview diagram has at most 10 nodes; more than that → group nodes.
- A **blocking** question is one where a different answer leads to a different option. A blocking question is still open → Discovery is not finished.
- No PII, credentials, or internal hosts / IPs in the diagram (R-078).
