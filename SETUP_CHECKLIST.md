# PridePulse Setup Checklist

## Required before implementation

- [ ] Keep the project labeled as independent and not officially endorsed by Crypto.com or the Loaded Lions team.

- [ ] Add the official PridePulse logo files and confirm usage rights.
- [ ] Add a transparent emblem asset and a complete wordmark asset.
- [ ] Add `PridePulse_logo.png` or the approved replacement to `public/assets/`.
- [ ] Add `image_54edf4.png` or confirm that it was only a reference image.
- [ ] Supply the 11 approved project entries from the Content Pipeline.
- [ ] Supply the 4 pending/outreach entries, kept separate from approved seed data.
- [ ] Confirm the exact project fields and categories used by the Content Pipeline.
- [ ] Confirm whether creator profiles are part of the first launch scope.

## Cronos Loaded Lions ownership verification

- [ ] Choose Cronos mainnet or testnet and provide the chain ID.
- [ ] Provide and verify the Loaded Lions collection contract address.
- [ ] Confirm whether the collection uses ERC-721 or ERC-1155.
- [ ] Specify whether one NFT or a minimum token count qualifies.
- [ ] Define whether staked, escrowed, bridged, or custodial holdings qualify.
- [ ] Choose the verification RPC or indexer provider.
- [ ] Provide server-side RPC/indexer credentials; never expose a service key in the browser.
- [ ] Approve the wallet connector and nonce/signature flow.
- [ ] Define verification freshness and recheck interval.
- [ ] Decide whether direct wallet ownership or delegation signatures are accepted.

## Supabase setup

- [ ] Create the Supabase project.
- [ ] Confirm the local/hosted migration workflow.
- [ ] Provide only public environment variables to browser code.
- [ ] Never put the Supabase service-role key in the browser or public repository.
- [ ] Add an admin authorization strategy using trusted JWT `app_metadata`.
- [ ] Configure trusted server/Edge Function policies for editorial publishing.
- [ ] Verify public policies with signed-out and signed-in test users.
