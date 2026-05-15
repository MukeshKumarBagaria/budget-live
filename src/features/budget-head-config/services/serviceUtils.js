export const unwrapApiData = (response) => {
    const payload = response?.data;

    if (payload == null) {
        return payload;
    }

    if (Array.isArray(payload)) {
        return payload;
    }

    if (Array.isArray(payload?.data)) {
        return payload.data;
    }

    return (
        payload?.data ??
        payload?.result ??
        payload?.payload ??
        payload?.records ??
        payload?.content ??
        payload
    );
};

export const resolveRecordId = (payload) => {
    if (payload == null) {
        return null;
    }

    if (Array.isArray(payload)) {
        return resolveRecordId(payload[0]);
    }

    return (
        payload?.txnDtlId ??
        payload?.id ??
        payload?.txnId ??
        payload?.recordId ??
        payload?.data?.txnDtlId ??
        payload?.data?.id ??
        null
    );
};

export const ensureArray = (payload) => {
    if (Array.isArray(payload)) {
        return payload;
    }

    if (payload == null) {
        return [];
    }

    return [payload];
};
