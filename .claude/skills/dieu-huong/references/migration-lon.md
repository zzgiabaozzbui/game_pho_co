# Hiện đại hoá / migration lớn

Used for upgrading / migrating a whole system (flow #9). Not for a new feature or a single bugfix.

Level HIGH or above (R-117): `writing-plans` → USER approves before touching files. Artifacts per R-092.

1. **Pick the type**, write it into `intent.md`: *Uplift* (version upgrade) · *Transform* (change stack) · *Reimagine* (rebuild).
2. **Code map:** hand off to `researcher`, `main` writes the result into `research.md`: dependencies, flows, business rules with `path:line`; the old
   code style per `quet-phong-cach.md`.
3. **Certificate** in `spec.md`, drafted with the reviewer: old tests green · characterization tests (R-130) ·
   compare old/new results · security scan. Each condition is a runnable command, exit 0 = pass.
   **Roadmap:** before the pilot, propose the expected `Đích` `nang_cap`: the Certificate is `tieu_chi`, each partition split in steps
   4–5 is a `giai_doan` item (`docs-standards` › `lo-trinh.md`). The project has no `docs/du-an/lo-trinh.json` → propose
   creating a roadmap (flow #20) in the same message. Write only after the USER approves; already proposed in the session → do not ask again.
4. **Pilot:** split into partitions, finish one small partition through review; record the tokens and the number of reruns
   in `review.md` → estimate the cost of the whole project, choose the model by difficulty (R-007).
5. **Each partition:** freeze that partition's code, pass the CI gate, only then move to the next partition.
6. **Repeated errors:** the same flag raised many times → fix the workflow / rule (`bao-tri-luat`), do not patch each place.
