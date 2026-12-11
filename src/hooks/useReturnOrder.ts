import { useMemo, useState } from 'react';
import { MOCK_BUYER_RETURN_ORDER } from '../data/buyerAccountMock';
import { MockBuyerAccountService } from '../services/buyerAccountService';
import type { BuyerResult, BuyerReturnOrder } from '../types/buyer';

export interface ReturnFlow {
  readonly order: BuyerReturnOrder;
  readonly request: (itemIds: readonly string[]) => Promise<BuyerResult<BuyerReturnOrder>>;
  readonly registerGuide: (carrier: string, guide: string) => Promise<BuyerResult<BuyerReturnOrder>>;
}

/** La devolución en curso, viva mientras dure la sesión del comprador. */
export function useReturnOrder(): ReturnFlow {
  const account = useMemo(() => new MockBuyerAccountService(), []);
  const [order, setOrder] = useState<BuyerReturnOrder>(MOCK_BUYER_RETURN_ORDER);
  return useMemo(() => {
    const keep = (result: BuyerResult<BuyerReturnOrder>): BuyerResult<BuyerReturnOrder> => {
      if (result.ok) setOrder(result.data);
      return result;
    };
    return {
      order,
      request: (itemIds) => account.requestReturn(itemIds).then(keep),
      registerGuide: (carrier, guide) => account.registerReturnGuide(carrier, guide).then(keep),
    };
  }, [account, order]);
}
