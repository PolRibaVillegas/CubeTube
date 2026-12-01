# Smooth analytics and comment likes

**Approved on:** 2026-12-01
**Approved by:** Project team (approval confirmed by requester)
**Used for:** Improving the analytics line chart and showing each signed-in user's comment-like state

## Prompt

Perfect, now one think, i would like that the graph lines are curved and smothed if could be possible to have an
easy view on it also if could be posible it would be nice that that in the comment section, the likes on the comments
are implemented the same way visualy as the video like, with an heart icon and the mark just whenever you give the
like to the comment or not.

## Notes

Keep the chart data and axes intact while smoothing the SVG line. Load comment like state for the current authenticated
user from persisted state, without exposing other users' IDs.
