import { useMemo, useState } from 'react';
import { MOCK_BUYER_ADDRESSES } from '../data/buyerAccountMock';
import { MockBuyerAccountService } from '../services/buyerAccountService';
import type { BuyerAddress, BuyerAddressDraft, BuyerResult } from '../types/buyer';

export interface AddressBook {
  readonly addresses: readonly BuyerAddress[];
  readonly save: (draft: BuyerAddressDraft, addressId?: string) => Promise<BuyerResult<readonly BuyerAddress[]>>;
  readonly setPrimary: (addressId: string) => Promise<BuyerResult<readonly BuyerAddress[]>>;
  readonly remove: (addressId: string) => Promise<BuyerResult<readonly BuyerAddress[]>>;
  /** Un envío nuevo bloquea los cambios de esa dirección (BR-62). */
  readonly markInUse: (addressId: string) => Promise<BuyerResult<readonly BuyerAddress[]>>;
}

/** Direcciones del comprador, compartidas entre P19 y el checkout. Solo en memoria. */
export function useAddressBook(): AddressBook {
  const account = useMemo(() => new MockBuyerAccountService(), []);
  const [addresses, setAddresses] = useState<readonly BuyerAddress[]>(MOCK_BUYER_ADDRESSES);
  return useMemo(() => {
    const keep = (result: BuyerResult<readonly BuyerAddress[]>): BuyerResult<readonly BuyerAddress[]> => {
      if (result.ok) setAddresses(result.data);
      return result;
    };
    return {
      addresses,
      save: (draft, addressId) => account.saveAddress(draft, addressId).then(keep),
      setPrimary: (addressId) => account.setPrimary(addressId).then(keep),
      remove: (addressId) => account.removeAddress(addressId).then(keep),
      markInUse: (addressId) => account.markInUse(addressId).then(keep),
    };
  }, [account, addresses]);
}
