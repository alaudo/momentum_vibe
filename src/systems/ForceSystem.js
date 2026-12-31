import { FORCE_MAX, FORCE_BASE_COST } from '../constants.js';

export default class ForceSystem {
  constructor(maxForce = FORCE_MAX) {
    this.maxForce = maxForce;
    this.currentForce = maxForce;
    this.movesThisCycle = 0;
  }

  canShoot(weight, power) {
    return this.currentForce >= this.getCost(weight, power);
  }

  getCost(weight, power) {
    return Math.ceil(power * weight * FORCE_BASE_COST / 10);
  }

  spend(cost) {
    this.currentForce = Math.max(0, this.currentForce - cost);
    this.movesThisCycle++;
  }

  replenish(amount) {
    this.currentForce = Math.min(this.maxForce, this.currentForce + amount);
  }

  getPercentage() {
    return this.currentForce / this.maxForce;
  }
}
