---
title: Example post
description: A draft that shows everything a post can contain.
draft: true
---

To start a post, copy this file to `src/posts/YYYY-MM-DD-short-title.md`. While it has the `draft` line, it shows up only in the preview on your computer. Delete that line when the post is ready to publish.

Math works as it does in LaTeX. Inline: for every $x^* \in \bin^n$ there is a $w$ with $\abs{w} \le \poly(n)$. Displayed:

$$
\Pr_{r \leftarrow S^n}\bigl[\, p(r_1, \dots, r_n) = 0 \,\bigr] \;\le\; \frac{d}{\abs{S}}.
$$

Macros such as `\poly` and `\bin` are defined in `src/_data/macros.yaml`.

## Theorems and proofs

::: lemma Schwartz–Zippel
Let $p \in \F[x_1, \dots, x_n]$ be a nonzero polynomial of total degree $d$, and let $S \subseteq \F$ be finite and nonempty. For $r$ uniform in $S^n$, $\Pr[p(r) = 0] \le d / \abs{S}$.
:::

::: proof
By induction on $n$. For $n = 1$, a nonzero polynomial of degree $d$ has at most $d$ roots. For $n > 1$, write

$$
p(x_1, \dots, x_n) = \sum_{i=0}^{k} x_1^i \, p_i(x_2, \dots, x_n)
$$

with $p_k \neq 0$, so that $\deg p_k \le d - k$. By induction, $p_k(r_2, \dots, r_n) = 0$ with probability at most $(d-k)/\abs{S}$. Otherwise, $p(x_1, r_2, \dots, r_n)$ is a nonzero polynomial of degree $k$ in $x_1$, so $r_1$ is one of its roots with probability at most $k/\abs{S}$. Add the two bounds.
:::

You can also use `theorem`, `corollary`, `proposition`, `claim`, `definition` and `remark`.

## Everything else

- **Bold**, *italic* and [links](https://eprint.iacr.org).
- Footnotes.[^1]
- Images: put the file in `src/assets/` and write `![Description](/assets/picture.png)`.

```python
def probably_zero(p, field):
    return p(field.random()) == 0
```

[^1]: Like this one.
