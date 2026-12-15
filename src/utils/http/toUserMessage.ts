/** Default copy when we have nothing safer to show. */
export const GENERIC_ERROR = 'Something went wrong. Please try again.'
export const NETWORK_ERROR =
  "Couldn't reach the server. Check your connection and try again."
export const SESSION_EXPIRED = 'Your session expired. Please sign in again.'

/**
 * Exact backend / legacy strings → user-facing English.
 * Keys are lowercased trimmed.
 */
const EXACT: Record<string, string> = {
  // Generic backend stubs
  'not support': "This action isn't available right now.",
  'you cannot buy from your own store': 'You cannot buy from your own store.',
  'featured guide listings cannot be purchased — open the listing for official pricing':
    'Featured guide listings are not for sale here — open the listing for official pricing.',
  'product is not available for purchase': 'This product is not available for purchase.',
  'partial refund requires amount': 'Enter the partial refund amount.',
  'invalid refund amount': 'Enter a valid refund amount greater than zero.',
  'refund amount exceeds order total': 'Refund amount cannot exceed the order total.',
  'refund amount exceeds remaining refundable total':
    'Refund amount cannot exceed what is still refundable on this order.',
  'invalid order total': 'This order total is invalid. Please contact support.',
  'account suspended': 'This account is suspended. Contact Support if you need a review.',
  'ops access requires an official or support account':
    'Ops console is only available to official or support accounts.',
  'OpenNode requires system.public-api-url for payment webhooks — set it to your public API base (e.g. https://api.deshop.space)':
    'Lightning (OpenNode) is not configured for webhooks yet. Please try again later or use on-chain payment.',
  'invalid authenticator code': 'That authenticator or recovery code is invalid.',
  'setup expired, please start again': 'Authenticator setup expired. Please start again.',
  'authenticator already enabled': 'Authenticator is already enabled on this account.',
  'authenticator is not enabled': 'Authenticator is not enabled on this account.',
  'only voided orders can be force-reopened':
    'Only voided orders can be force-reopened after a late payment.',
  'invalid late payment action': 'That late-payment action is not supported.',
  'invalid collection slug':
    'Collection slug must use lowercase letters, numbers, and hyphens.',
  'collection not found': "We couldn't find that collection.",
  'collection can include at most 24 products': 'A collection can include at most 24 products.',
  'one or more products are not yours': 'One or more selected products are not yours.',
  'title required': 'Please enter a collection title.',
  'no support': "This action isn't available right now.",
  'not found': "We couldn't find what you're looking for.",
  'something wrong': GENERIC_ERROR,
  'service error': GENERIC_ERROR,
  'no permission': "You don't have permission to do that.",
  'permission denied': "You don't have permission to do that.",

  // Auth
  'email is required': 'Please enter a valid email.',
  'user already exists': 'An account with this email already exists. Try signing in.',
  'not found the code': 'That code has expired. Request a new one.',
  'code is invalid': "That code isn't valid. Please try again.",
  'account not found, please register first':
    'No account found for this email. Please register first.',
  'verification code expired or not found': 'That code has expired. Request a new one.',
  'invalid verification code': "That code isn't valid. Please try again.",
  'failed to generate unique username':
    "Couldn't finish creating your account. Please try again.",

  // Orders / payment
  'order must contain at least one item': 'Your cart is empty.',
  'invalid shipping type': 'This checkout step is no longer used for digital goods.',
  'invalid shipping address': 'Physical shipping addresses are not used on DeShop.',
  'invalid confirmation number': "Confirmation text doesn't match. Please try again.",
  'payment already confirmed': 'Payment was already confirmed.',
  'order already paid': 'This order is already paid.',
  'transaction not successful': "That transaction isn't confirmed on-chain yet.",
  'order state has changed, please refresh and try again':
    'This order changed. Refresh the page and try again.',
  'shipping already confirmed': 'Delivery was already marked as ready.',
  'payment not confirmed yet': 'Payment still needs to be confirmed first.',
  'shipping not confirmed yet': 'Delivery is still processing. Please try again shortly.',
  'order already confirmed': 'This order is already complete.',
  'not support the coin': "This cryptocurrency isn't supported here.",
  'not support the address': "That wallet address isn't valid for this network.",
  'invalid crypto rate': "Couldn't get a valid exchange rate. Please try again.",
  'no matching transaction found':
    "We couldn't find a matching on-chain transaction. Double-check the TX ID.",
  'transaction not found on chain':
    "We couldn't find that transaction on this network. Check the TxID and chain.",
  'transaction not found':
    "We couldn't find that transaction on this network. Check the TxID and chain.",
  'transaction failed on-chain': 'The transaction failed on-chain.',
  'transaction already used':
    'That transaction was already applied to another order.',
  'can not find the contract': "Couldn't find that token contract on this network.",
  'decimals can not be 0': 'This token configuration is invalid.',

  // Products / catalog
  'product not found': "We couldn't find that product.",
  'story already exists': 'A story for this product already exists.',
  'transaction already exists': 'This transaction was already recorded.',
  'variant already exists': 'That product variant already exists.',
  'slug already exists': 'That product URL is already taken. Try another slug.',
  'slug exist': 'That product URL is already taken. Try another slug.',
  'slug must use lowercase letters, numbers, and hyphens':
    'Slug must use lowercase letters, numbers, and hyphens (e.g. my-product).',
  'username already exists': 'That username is already taken.',
  'invalid story status': 'Invalid story status.',
  'invalid product status': 'Invalid product status.',
  'invalid support category': 'Please choose a valid support category.',
  'message is too short': 'Please add a bit more detail to your message.',
  'only virtual products are supported':
    'DeShop only supports digital products. Physical goods are not available.',
  'invalid inventory policy type': 'Invalid inventory setting.',
  'invalid value type': 'Invalid value.',
  'field is required': 'Please fill in all required fields.',
  'price must be greater than 0': 'Price must be greater than 0.',
  'compare-at price must be greater than or equal to the selling price':
    'Compare-at price must be greater than or equal to the selling price.',
  'inventory quantity cannot be negative': 'Inventory quantity cannot be negative.',
  'position must be greater than 0': 'Position must be greater than 0.',
  'tax amount is required when taxable is enabled':
    'Tax amount is required when taxable is enabled.',
  'taxable must be true or false': 'Taxable must be true or false.',
  'at least one product option with name and values is required':
    'At least one product option with name and values is required.',
  'at least one product image is required': 'At least one product image is required.',
  'option values must be unique': 'Option values must be unique.',
  'please enter a valid http(s) url': 'Please enter a valid http(s) URL.',
  'each option needs both a name and comma-separated values':
    'Each option needs both a name and comma-separated values.',
  'each option needs at least one value': 'Each option needs at least one value.',
  'discounts cannot exceed price': 'Discount cannot exceed the selling price.',
  'discounts cannot be negative': 'Discount cannot be negative.',
  'discounts is invalid': 'Please enter a valid discount amount.',
  'tip cannot be negative': 'Service fee cannot be negative.',
  'tip is invalid': 'Please enter a valid service fee.',
  'tax amount must be greater than 0': 'Tax amount must be greater than 0.',
  'compare-at price is invalid': 'Compare-at price is invalid.',

  // Files
  'file not found': 'No file was selected.',
  'file too large': 'That file is too large.',
  'file type not allowed': 'That file type is not allowed.',
  'file content type mismatch': "That file's content doesn't match its type.",
  'upload failed': 'Upload failed. Please try again.',

  // Axios / browser noise
  'network error': NETWORK_ERROR,
  'failed to fetch': NETWORK_ERROR,
  'request failed with status code 401': SESSION_EXPIRED,
  'unauthorized': SESSION_EXPIRED,
}

const TECHNICAL =
  /record not found|sqlstate|gorm\.|panic:|stack trace|ECONNREFUSED|ECONNRESET|ETIMEDOUT|json:|cannot unmarshal|unmarshal|tcp |EOF|status code \d+|undefined is not|null is not|TypeError:|ReferenceError:/i

/**
 * Map any raw API / Error / axios message into safe UI copy.
 * Prefer a contextual `fallback` over leaking technical backend text.
 */
export function toUserMessage(raw: unknown, fallback: string = GENERIC_ERROR): string {
  if (raw == null) return fallback

  let text = ''
  if (typeof raw === 'string') text = raw
  else if (raw instanceof Error) text = raw.message
  else if (typeof raw === 'object' && raw !== null && 'message' in raw) {
    const m = (raw as { message?: unknown }).message
    text = typeof m === 'string' ? m : String(m ?? '')
  } else text = String(raw)

  text = text.trim()
  if (!text) return fallback

  const lower = text.toLowerCase()
  if (EXACT[lower]) return EXACT[lower]

  if (/^request failed with status code 401$/i.test(text)) return SESSION_EXPIRED
  if (/^request failed with status code 5\d\d$/i.test(text)) {
    return 'Something went wrong on our side. Please try again.'
  }
  if (/^request failed with status code \d+$/i.test(text)) return fallback
  if (TECHNICAL.test(text)) return fallback

  // Already a readable sentence from our APIs — keep it.
  if (text.length >= 12 && /[a-z]/i.test(text) && /\s/.test(text)) {
    return text
  }

  return fallback
}

/** Use in catch blocks: getErrorMessage(e, 'Couldn’t save settings.') */
export function getErrorMessage(error: unknown, fallback: string = GENERIC_ERROR): string {
  return toUserMessage(error, fallback)
}
