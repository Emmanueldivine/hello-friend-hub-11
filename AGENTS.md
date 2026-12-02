<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep school-name canonicalization in a shared pure utility so admin school counts and filters use the same rules and can be regression-tested.
- Keep alternate student previews in isolated routes with dedicated browser storage; never call live account, upload, or payment services from a design preview, because comparison must not alter real student activity.
