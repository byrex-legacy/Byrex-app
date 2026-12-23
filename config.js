/* App settings. Leave '' for anything you don't have yet. */
window.BYREX_CONFIG = {
  APP_NAME: 'BYREX',
  OPEN: true,          /* true = the app is open to everyone with the link; false = only the owner and invited people ("coming soon" screen) */
  BROKER_LINK: '',      /* your partner (IB) link; while empty the Pro page shows only the monthly plan */
  MIN_DEPOSIT: '',      /* smallest broker deposit for free Pro (set with the broker link) */
  MONTHLY_PRICE:'50$', /* monthly Pro price */
  SALE_PRICE:'20$', /* discounted price shown until SALE_UNTIL; leave '' for no discount */
  SALE_UNTIL: '2099-01-01', /* the discount ends at midnight (Iraq time) at the start of this day */
  STATEMENT_URL: '',   /* public Myfxbook link of the verified statement; while empty the app shows "coming soon" */
  WA_TOKEN: ''          /* Cloudflare Web Analytics token (visitor stats, no cookies); leave '' to turn off */
};
