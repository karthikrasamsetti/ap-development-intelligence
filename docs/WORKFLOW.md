# Git workflow

| Branch | Purpose |
| --- | --- |
| `develop` | Day-to-day implementation, fixes, and documentation |
| `main` | Tested releases and the default GitHub branch |

## Make a change

```sh
git switch develop
git pull --ff-only origin develop
# Edit and test your changes.
git add <files>
git commit -m "Describe the change"
git push origin develop
```

## Check the app

Run the backend suite from the repository root. Run frontend checks from
`frontend/`.

```sh
docker compose build api
docker compose run --rm --no-deps api python -m pytest -q
cd frontend
npm ci
npm run typecheck
npm run build -- --webpack
```

For UI changes, also lint the touched files and open the affected page locally.
The full `npm run lint` command shows repository-wide findings.

## Release to main

After the checks pass on `develop`, open a GitHub pull request from `develop` to
`main` and use a merge commit. With direct merge access, these commands do
the same merge locally.

```sh
git switch main
git pull --ff-only origin main
git fetch origin develop
git merge --no-ff origin/develop
git push origin main
git switch develop
```

Keep fixes flowing through `develop`. If a release-only fix lands on `main`,
merge it back into `develop` before starting the next release.
