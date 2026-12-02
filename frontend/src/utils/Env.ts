export const getEnv = () => {
  const { VITE_API_URL, VITE_API_DOMAIN, VITE_MEDIA_DOMAIN, ...otherViteConfig } = import.meta.env;
  const apiBaseUrl = VITE_API_URL?.trim() || (VITE_API_DOMAIN ? `${VITE_API_DOMAIN}/api` : '/api');

  return {
    API_BASE_URL: apiBaseUrl.replace(/\/+$/, ''),
    MEDIA_BASE_URL: `${VITE_MEDIA_DOMAIN}/media`,
    __vite__: otherViteConfig,
  };
};
