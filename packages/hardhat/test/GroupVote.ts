import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.create();

describe("GroupVote", function () {
  async function deploy() {
    const [alice, bob] = await ethers.getSigners();
    const vote = await ethers.deployContract("GroupVote");
    await vote.waitForDeployment();
    return { vote, alice, bob };
  }

  it("starts with zero votes and an unused address", async function () {
    const { vote, alice } = await deploy();
    expect((await vote.getResults()).slice(1)).to.deep.equal([0n, 0n]);
    expect(await vote.hasVoted(alice.address)).to.equal(false);
  });

  it("records a vote in favor and updates the address status", async function () {
    const { vote, alice } = await deploy();
    await (await vote.connect(alice).vote(true)).wait();
    expect((await vote.getResults()).slice(1)).to.deep.equal([1n, 0n]);
    expect(await vote.hasVoted(alice.address)).to.equal(true);
  });

  it("counts a vote against from another address", async function () {
    const { vote, alice, bob } = await deploy();
    await (await vote.connect(alice).vote(true)).wait();
    await (await vote.connect(bob).vote(false)).wait();
    expect((await vote.getResults()).slice(1)).to.deep.equal([1n, 1n]);
  });

  it("emits VoteCast with the sender and their choice", async function () {
    const { vote, bob } = await deploy();
    await expect(vote.connect(bob).vote(false)).to.emit(vote, "VoteCast").withArgs(bob.address, false);
  });

  it("rejects a second vote from the same address", async function () {
    const { vote, alice } = await deploy();
    await (await vote.connect(alice).vote(true)).wait();
    await expect(vote.connect(alice).vote(false)).to.be.revertedWith("Already voted");
    expect((await vote.getResults()).slice(1)).to.deep.equal([1n, 0n]);
  });
});
