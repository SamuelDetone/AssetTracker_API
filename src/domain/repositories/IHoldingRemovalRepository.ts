import { Holding } from '../entities/Holding.js';

export interface IHoldingRemovalRepository {
  findById(id: string): Promise<Holding | null>;
  deactivateById(id: string): Promise<boolean>;
}
