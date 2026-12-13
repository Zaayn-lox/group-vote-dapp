import { artifacts, deployScript } from "../rocketh/deploy.js";

export default deployScript(
  async env => {
    const contract = await env.deploy("GroupVote", {
      account: env.namedAccounts.deployer,
      artifact: artifacts.GroupVote,
      args: [],
    });

    console.log("GroupVote:", contract.address);
  },
  { tags: ["GroupVote"] },
);
