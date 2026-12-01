# Persist analytics and user data

**Approved on:** 2026-12-01
**Approved by:** Project team (approval confirmed by requester)
**Used for:** Persisting development data and ensuring video view history survives backend restarts

## Prompt

I need your help to implement somehting. As you will see i had ask you to help me implement analitics graph for
video in a time - views graph.

The issue i have is the following:
- I'm opening spring boot and run pnm run dev but then i see that all graph are empty and show a message that there
  are not views or some similar mesage.
- My suposition is that we don't have a good persistance in order to save the views, new accounts, new videos, new
  likes, new views, new subscriptions, new comments, new comment likes. So if you could first check that my
  suposition is right would be nice, after confirm i woud like that you implement this good persistance so analitics
  works. I would like to hear your propose but i suppose the best option is see how in store thevideos store the
  persistance that we started with.

## Notes

The requester confirmed team approval and asked to proceed after the diagnosis. Per-video view history, video likes,
comments, and comment likes already use persistent video metadata JSON. The time chart can only graph dated view
entries; old aggregate counts cannot be assigned accurate dates retroactively. A later request added a one-time
synthetic backfill for legacy positive view counts lacking dated history; it stores at most 365 daily buckets,
marks that data in JSON and leaves existing dated history untouched.
