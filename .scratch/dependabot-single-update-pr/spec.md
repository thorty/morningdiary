Status: ready-for-agent

# Spec: Grouped Dependabot updates

## Problem Statement

Dependabot currently opens separate branches and pull requests for dependency updates. The maintainer wants fewer routine pull requests without delaying or hiding security updates, and needs to retain the existing CI and manual review process.

## Solution

Use Dependabot's native multi-ecosystem grouping to collect routine version updates in a weekly pull request across the configured ecosystems. Security updates remain separate so they can be handled promptly. Existing pull requests are reviewed individually; the new grouping does not automatically merge or close them.

This reduces routine pull requests but does not guarantee that only one Dependabot branch or pull request exists at any time.

## User Stories

1. As the maintainer, I want routine dependency updates grouped, so that I have fewer pull requests to review.
2. As the maintainer, I want version updates checked weekly, so that dependency maintenance follows a predictable cadence.
3. As the maintainer, I want backend Python updates in the group, so that backend maintenance is included.
4. As the maintainer, I want frontend npm updates in the group, so that frontend maintenance is included.
5. As the maintainer, I want updates to both Docker base images in the group, so that container maintenance is included.
6. As the maintainer, I want GitHub Actions updates in the group, so that workflow dependencies are maintained.
7. As the maintainer, I want updates across these ecosystems in one routine group, so that I can review them together.
8. As the maintainer, I want security updates handled separately from routine updates, so that urgent fixes are not held for the weekly group.
9. As the maintainer, I want existing security alerts and updates to retain their behavior, so that grouping does not hide vulnerabilities.
10. As the maintainer, I want the existing CI checks to run on grouped pull requests, so that incompatible changes are detected.
11. As the maintainer, I want the existing CI checks to run on security pull requests, so that fixes are validated before merging.
12. As the maintainer, I want existing CodeQL behavior preserved, so that grouping does not change code-scanning policy.
13. As the maintainer, I want failed required checks to remain blocking, so that an unsafe update is not merged accidentally.
14. As the maintainer, I want to review and merge updates manually, so that I retain control of changes.
15. As the maintainer, I want existing Dependabot pull requests left for individual review, so that their changes are not silently discarded.
16. As the maintainer, I want to understand that extra pull requests can still occur, so that I do not mistake native limitations for a failure of grouping.
17. As the maintainer, I want the grouping and its limitations documented, so that I know how to maintain the configuration.
18. As the maintainer, I want to be able to split a troublesome group later, so that a failing dependency is easier to identify.
19. As the maintainer, I want no automated deployment or merge added, so that the existing release process remains unchanged.

## Implementation Decisions

- Configure one native multi-ecosystem group for routine version updates across the existing uv, npm, Docker, and GitHub Actions configurations, covering both Docker directories.
- Retain the weekly schedule for routine version updates and include all dependencies currently covered by these configurations. Preserve applicable existing Dependabot settings.
- Security updates are not part of the routine group. Preserve existing security-update and alert settings; do not disable, suppress, or deliberately delay them to reduce pull request counts.
- Retain existing pull request CI checks, CodeQL behavior, branch protection, and manual merge policy. No privileged consolidation workflow or new credentials are needed merely to group routine updates.
- Do not automatically close, merge, or rewrite existing Dependabot pull requests or branches. The maintainer may review, merge, or close them individually.
- Explain the weekly group, separate security updates, and native limitations in the existing CI documentation. Splitting a troublesome group is a future operational option, not an additional default group.
- Do not promise that later updates always join the same open pull request or that GitHub will never create extra pull requests.

## Testing Decisions

- The highest test seam is GitHub's observable Dependabot and pull request workflow, using the existing CI and CodeQL workflows. Good tests check externally visible grouped updates and check results, not internal configuration layout.
- Validate the Dependabot configuration with an appropriate official or existing validator when available, including both Docker directories and all intended ecosystems. Syntax validation alone does not demonstrate actual grouping.
- When suitable updates and GitHub access are available, verify that a scheduled run groups eligible routine updates across ecosystems and that existing pull request checks run as applicable.
- Verify that security updates remain separately handled and available without waiting for the weekly version-update schedule. Record any scenario that cannot be observed live rather than claiming it passed.
- Verify that existing open Dependabot pull requests are not automatically closed or changed by the adoption process.
- The existing CI and CodeQL pull request workflows are prior art; no dedicated Dependabot integration tests were identified.

## Out of Scope

- A strict guarantee of only one Dependabot branch or pull request at all times.
- Custom automation that consolidates security and version updates, automatic pull request merging, deployment, or weakening security and merge policies.
- Automatically closing or merging existing pull requests and proactively splitting the routine group into several groups.

## Further Notes

- GitHub documents that grouped security updates cannot be combined across ecosystems or with version updates: https://docs.github.com/en/code-security/concepts/supply-chain-security/dependabot-security-updates#about-grouped-security-updates
- Multi-ecosystem grouping reference: https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference#multi-ecosystem-groups-
