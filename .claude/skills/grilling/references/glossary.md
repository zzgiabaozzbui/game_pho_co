<!-- Rút từ github.com/mattpocock/skills · skills/engineering/domain-modeling/GLOSSARY-FORMAT.md (MIT, © 2026 Matt Pocock). -->

# Định dạng GLOSSARY.md

```md
# <Tên ngữ cảnh>

<Một–hai câu: ngữ cảnh này là gì, vì sao có.>

## Thuật ngữ

**Hồ sơ**:
<Một–hai câu: nó là gì.>
_Tránh_: đơn, phiếu
```

- **Choose decisively.** Several words for one concept → pick one, put the others in `_Tránh_`.
- **Short definitions**, at most two sentences: what it **is**, not what it does.
- **Business-specific terms only.** General programming concepts (timeout, retry, DTO) do not belong, even if the project uses them a lot.
- **Group under subsections** when natural clusters exist; with a single cluster, keep it flat.
- **No PII, no real data** as examples (R-078).

`GLOSSARY-MAP.md` (several contexts): section `## Ngữ cảnh` — each line `[Tên](<đường-dẫn/GLOSSARY.md>): một câu`; section
`## Quan hệ` — each line `**A → B**: A phát gì / gọi gì, B dùng thế nào`.
