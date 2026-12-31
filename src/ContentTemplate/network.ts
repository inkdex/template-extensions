// SPDX-FileCopyrightText: 2026 The Inkdex maintainers
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import {
  BasicRateLimiter,
  PaperbackInterceptor,
  type Request,
  type Response,
} from "@paperback/types";

import { DOMAIN } from "./models";

export const mainRateLimiter = new BasicRateLimiter("rateLimiter", {
  numberOfRequests: 3,
  bufferInterval: 1,
  ignoreImages: true,
});

class MainInterceptor extends PaperbackInterceptor {
  // Adds the headers that every request needs
  override async interceptRequest(request: Request): Promise<Request> {
    return {
      ...request,
      headers: {
        ...request.headers,
        referer: `${DOMAIN}/`,
        "user-agent": await Application.getDefaultUserAgent(),
      },
    };
  }

  // Throws for every failed request, and can change the data, such as descrambling images
  override async interceptResponse(
    request: Request,
    response: Response,
    data: ArrayBuffer,
  ): Promise<ArrayBuffer> {
    if (response.status < 200 || response.status >= 300) {
      throw new Error(`Request to ${request.url} failed with status ${response.status}`);
    }

    return data;
  }
}

export const mainInterceptor = new MainInterceptor("interceptor");

export async function makeRequest(request: Request): Promise<string> {
  const [, buffer] = await Application.scheduleRequest(request);
  return Application.arrayBufferToUTF8String(buffer);
}
