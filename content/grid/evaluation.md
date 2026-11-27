+++
title = "Grid evaluation and E2E guide"
description = "Choose a Grid scenario to run on Kind or through Triggered Integration Test."
type = "guides"
product = "grid"
+++

<p>Choose a scenario, then follow its run guide for image setup, prerequisites, and resource requirements. Run the commands from the Grid checkout and set <code>EVIDENCE_DIR</code> to your output directory.</p>

## Kind scenarios

<div class="gn-evaluation-table">
<table>
<caption>Grid evaluations on Kind</caption>
<thead><tr><th scope="col">Scenario</th><th scope="col">xtask command</th><th scope="col">Run guide</th></tr></thead>
<tbody>
<tr><th scope="row">llm-d Grid site routing<small>Full mode exercises <code>grid_site_route</code> with cross-site llm-d signals. Quick mode checks local scoring and recovery.</small></th><td><code>cargo xtask env run-grid-llmd-pool-metrics-demo --forge-config tests/e2e/topologies/grid-llmd-pool-metrics/forge.yaml --full --teardown --evidence-dir &quot;$EVIDENCE_DIR&quot;</code></td><td><a href="https://github.com/praxis-proxy/grid/blob/v0.3.2/tests/e2e/topologies/grid-llmd-pool-metrics/README.md">Setup and run</a></td></tr>
<tr><th scope="row">Provider traffic and regional policy</th><td><code>GRID_XTASK_GRID_GATEWAY_IMAGE=&quot;grid-gateway:$IMAGE_TAG&quot; cargo xtask env run-grid-provider-traffic-qualification --forge-config tests/e2e/topologies/grid-provider-traffic/forge.yaml --full --teardown --evidence-dir &quot;$EVIDENCE_DIR&quot;</code></td><td><a href="https://github.com/praxis-proxy/grid/blob/v0.3.2/tests/e2e/topologies/grid-provider-traffic/README.md">Setup and run</a></td></tr>
<tr><th scope="row">Operator-derived local routing</th><td><code>cargo xtask env run-grid-operator-routing-qualification --forge-config tests/e2e/topologies/grid-operator-routing/forge.yaml --teardown --keep-on-failure --evidence-dir &quot;$EVIDENCE_DIR&quot;</code></td><td><a href="https://github.com/praxis-proxy/grid/blob/v0.3.2/tests/e2e/topologies/grid-operator-routing/README.md">Setup and run</a></td></tr>
<tr><th scope="row">Static weighted routing</th><td><code>GRID_XTASK_SIM_IMAGE=ghcr.io/llm-d/llm-d-inference-sim:v0.10.2 cargo xtask env run-grid-static-weighted-qualification --forge-config tests/e2e/topologies/grid-static-weighted/forge.yaml --quick --teardown --evidence-dir &quot;$EVIDENCE_DIR&quot;</code></td><td><a href="https://github.com/praxis-proxy/grid/blob/v0.3.2/tests/e2e/topologies/grid-static-weighted/README.md">Setup and run</a></td></tr>
<tr><th scope="row">Distributed token quota</th><td><code>cargo xtask env run-grid-token-rate-limit-qualification --forge-config tests/e2e/topologies/grid-token-rate-limit/forge.yaml --image-tag &quot;$IMAGE_TAG&quot; --evidence-dir &quot;$EVIDENCE_DIR&quot;</code></td><td><a href="https://github.com/praxis-proxy/grid/blob/v0.3.2/tests/e2e/topologies/grid-token-rate-limit/README.md">Setup and run</a></td></tr>
<tr><th scope="row">Single-cluster multi-gateway</th><td><code>cargo xtask env run-grid-single-cluster-multi-gateway-qualification --forge-config tests/e2e/topologies/grid-single-cluster-multi-gateway/forge.yaml --evidence-dir &quot;$EVIDENCE_DIR&quot;</code></td><td><a href="https://github.com/praxis-proxy/grid/blob/v0.3.2/tests/e2e/topologies/grid-single-cluster-multi-gateway/README.md">Setup and run</a></td></tr>
<tr><th scope="row">Combined-site lifecycle</th><td><code>cargo xtask env run-grid-combined-site-demo --forge-config tests/e2e/topologies/grid-combined-site/forge.yaml --full --teardown --evidence-dir &quot;$EVIDENCE_DIR&quot;</code></td><td><a href="https://github.com/praxis-proxy/grid/blob/v0.3.2/tests/e2e/topologies/grid-combined-site/README.md">Setup and run</a></td></tr>
<tr><th scope="row">Global load balancing</th><td><code>cargo xtask env run-grid-glb-demo --forge-config tests/e2e/topologies/grid-glb-demo/forge.yaml --full --teardown --evidence-dir &quot;$EVIDENCE_DIR&quot;</code></td><td><a href="https://github.com/praxis-proxy/grid/blob/v0.3.2/tests/e2e/topologies/grid-glb-demo/README.md">Setup and run</a></td></tr>
<tr><th scope="row">Workload inference without ingress</th><td><code>cargo xtask env run-grid-glb-demo --forge-config tests/e2e/topologies/grid-glb-demo/forge.yaml --no-ingress --full --teardown --evidence-dir &quot;$EVIDENCE_DIR&quot;</code></td><td><a href="https://github.com/praxis-proxy/grid/blob/v0.3.2/tests/e2e/topologies/grid-workload-inference/README.md">Setup and run</a></td></tr>
</tbody>
</table>
</div>

## Run in GitHub Actions

<p>For hosted CI, choose <code>llmd-pool-metrics-full</code> for Grid site routing or <code>llmd-pool-metrics-quick</code> for the focused check. <a href="https://github.com/praxis-proxy/grid/actions/workflows/triggered-integration-test.yaml">Triggered Integration Test</a></p>

{{< docs-link product="grid" source="docs/installation/existing-clusters.md" label="Install Grid on existing clusters" >}}
