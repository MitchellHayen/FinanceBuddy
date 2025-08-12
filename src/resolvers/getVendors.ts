import { Vendor } from "@prisma/client";
import { Context } from "../server";
import { buildTopLevelSortFromInput, SortOptions } from "../utils/getSortOrder";
import { buildVendorFilterInput, VendorInputFilter } from "../utils/vendorInputFilter";

interface VendorInputArgs {
    vendorFilter?: VendorInputFilter,
    sortFilter?: SortOptions
}

export async function getVendors(args: VendorInputArgs, context: Context): Promise<Vendor[]> {
    const where = {
        ...buildVendorFilterInput(args.vendorFilter)
    };

    const sort = buildTopLevelSortFromInput(args.sortFilter)

    const vendors = await context.prisma.vendor.findMany({
        where,
        ...sort
    })

    return vendors;
}