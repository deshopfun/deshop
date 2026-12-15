import { IS_DEVELOPMENT } from '@/packages/constants'

export class Http {
  static privacy_policy_md = '/docs/privacy_policy.md'
  static terms_and_conditions_md = '/docs/terms_and_conditions.md'
  static fees_md = '/docs/fees.md'
  static referral_md = '/docs/referral.md'

  static baseHttpPath = IS_DEVELOPMENT ? 'http://127.0.0.1:8899' : 'https://api.deshop.space'
  static baseWsHttpPath = IS_DEVELOPMENT ? 'ws://127.0.0.1:8899' : 'wss://api.deshop.space'
  static httpPath = IS_DEVELOPMENT ? 'http://127.0.0.1:8899/api' : 'https://api.deshop.space/api'

  static test = this.httpPath + '/client/test'

  static search = this.httpPath + '/client/search'
  static register = this.httpPath + '/client/register'
  static verify_invitation = this.httpPath + '/client/verify-invitation'
  static login = this.httpPath + '/client/login'
  static login_by_code = this.httpPath + '/client/login-by-code'
  static login_2fa = this.httpPath + '/client/login-2fa'
  static crypto_price = this.httpPath + '/client/crypto-price'
  static user_profile_by_username = this.httpPath + '/client/user-profile-by-username'
  static product_list = this.httpPath + '/client/product-list'
  static product_story_list = this.httpPath + '/client/product-story-list'
  static product_by_id = this.httpPath + '/client/product-by-unique'
  static product_story_by_id = this.httpPath + '/client/product-story-by-unique'
  static product_variant_by_option = this.httpPath + '/client/product-variant-by-option'
  static product_variant_by_option_list = this.httpPath + '/client/product-variant-by-option-list'
  /** Public list of all variants for a product_id. */
  static product_variant_list = this.httpPath + '/client/product-variant'
  static product_rating_by_id = this.httpPath + '/client/product-rating-by-id'
  static order_by_id = this.httpPath + '/client/order/order-by-id'
  static home_stat = this.httpPath + '/client/home-stat'
  static report = this.httpPath + '/client/report'
  static support = this.httpPath + '/client/support'

  // ops (official / support)
  static ops_summary = this.httpPath + '/client/ops/summary'
  static ops_tickets = this.httpPath + '/client/ops/tickets'
  static ops_ticket = this.httpPath + '/client/ops/ticket'
  static ops_reports = this.httpPath + '/client/ops/reports'
  static ops_product_delist = this.httpPath + '/client/ops/product/delist'
  static ops_product_relist = this.httpPath + '/client/ops/product/relist'
  static ops_user_ban = this.httpPath + '/client/ops/user/ban'
  static ops_user_unban = this.httpPath + '/client/ops/user/unban'
  static ops_late_payments = this.httpPath + '/client/ops/late-payments'
  static ops_late_payment = this.httpPath + '/client/ops/late-payment'
  static blockchainOrder = this.httpPath + '/client/blockchain-order'
  static product_compare = this.httpPath + '/client/product-compare'
  static product_update_list = this.httpPath + '/client/product-update-list'
  static outbound_click = this.httpPath + '/client/outbound-click'
  static advisor_chat = this.httpPath + '/client/advisor-chat'
  static advisor_sessions = this.httpPath + '/client/user/advisor-sessions'
  static advisor_session_messages = this.httpPath + '/client/user/advisor-session-messages'

  // AI (soft-fail; UI should tolerate available=false)
  static ai_compare_insight = this.httpPath + '/client/ai/compare-insight'
  static ai_listing_draft = this.httpPath + '/client/ai/listing-draft'
  static ai_story_draft = this.httpPath + '/client/ai/story-draft'
  static ai_updates_digest = this.httpPath + '/client/ai/updates-digest'
  static ai_update_rewrite = this.httpPath + '/client/ai/update-rewrite'
  static ai_promote_diagnose = this.httpPath + '/client/ai/promote-diagnose'
  static ai_semantic_search = this.httpPath + '/client/ai/semantic-search'
  static ai_classify = this.httpPath + '/client/ai/classify'
  static ai_listing_quality = this.httpPath + '/client/ai/listing-quality'
  static ai_risk_blurb = this.httpPath + '/client/ai/risk-blurb'
  static ai_product_summary = this.httpPath + '/client/ai/product-summary'
  static ai_order_help = this.httpPath + '/client/ai/order-help'
  static ai_support_draft = this.httpPath + '/client/ai/support-draft'
  static ai_pricing_check = this.httpPath + '/client/ai/pricing-check'
  static ai_abuse_scan = this.httpPath + '/client/ai/abuse-scan'

  // upload
  static upload_file = this.httpPath + '/client/file/upload-file'
  static upload_delivery_file = this.httpPath + '/client/file/upload-delivery-file'
  static product_delivery_codes = this.httpPath + '/client/product/delivery-codes'
  static order_delivery_file = this.httpPath + '/client/order/delivery-file'

  // user
  static user_setting = this.httpPath + '/client/user/user-setting'
  static authenticator_setup = this.httpPath + '/client/user/authenticator/setup'
  static authenticator_enable = this.httpPath + '/client/user/authenticator/enable'
  static authenticator_recovery = this.httpPath + '/client/user/authenticator/recovery'
  static authenticator_disable = this.httpPath + '/client/user/authenticator/disable'
  static user_notification_setting = this.httpPath + '/client/user/user-notification-setting'
  static user_telegram_test = this.httpPath + '/client/user/user-telegram-test'
  static user_alert_webhook_test = this.httpPath + '/client/user/user-alert-webhook-test'
  static delivery_webhook_test = this.httpPath + '/client/product/delivery-webhook-test'
  static user_discord_test = this.httpPath + '/client/user/user-discord-test'
  static user_notification = this.httpPath + '/client/user/user-notification'
  static user_manage = this.httpPath + '/client/user/user-manage'

  // product
  static product = this.httpPath + '/client/product/product'
  static product_by_login_id = this.httpPath + '/client/product/product-by-unique'
  static product_base = this.httpPath + '/client/product/product-base'
  static product_option = this.httpPath + '/client/product/product-option'
  static product_image = this.httpPath + '/client/product/product-image'
  static product_highlight = this.httpPath + '/client/product/product-highlight'
  static product_spec = this.httpPath + '/client/product/product-spec'
  static product_faq = this.httpPath + '/client/product/product-faq'
  static product_variant = this.httpPath + '/client/product/product-variant'
  static product_rating = this.httpPath + '/client/product/product-rating'
  static product_story = this.httpPath + '/client/product/product-story'
  static product_update = this.httpPath + '/client/product/product-update'
  static promote_stats = this.httpPath + '/client/product/promote-stats'
  static promote_dashboard = this.httpPath + '/client/promote/dashboard'
  static promote_credits_buy = this.httpPath + '/client/promote/credits/buy'
  static promote_boost_activate = this.httpPath + '/client/promote/boost/activate'
  static promote_boost_extend = this.httpPath + '/client/promote/boost/extend'
  static promote_referral = this.httpPath + '/client/promote/referral'
  static promote_collection = this.httpPath + '/client/promote/collection'
  static store_collection = this.httpPath + '/client/store-collection'
  static promote_coupon = this.httpPath + '/client/promote/coupon'
  static promote_coupon_preview = this.httpPath + '/client/promote/coupon/preview'

  // order
  static order = this.httpPath + '/client/order/order'
  static order_confirm_payment = this.httpPath + '/client/order/confirm-payment'
  static order_confirm = this.httpPath + '/client/order/confirm'
  static order_deliver = this.httpPath + '/client/order/deliver'
  static order_confirm_receipt = this.httpPath + '/client/order/confirm-receipt'
  static order_request_refund = this.httpPath + '/client/order/request-refund'
  static order_confirm_refund = this.httpPath + '/client/order/confirm-refund'
  static order_decline_refund = this.httpPath + '/client/order/decline-refund'
  static order_delete = this.httpPath + '/client/order/order'

  // transaction
  static transaction = this.httpPath + '/client/transaction/transaction'
  static transaction_by_id = this.httpPath + '/client/transaction/transaction-by-id'
  static transaction_paste_tx_id = this.httpPath + '/client/transaction/transaction-paste-tx-id'

  // wallet
  static wallet = this.httpPath + '/client/wallet/wallet'
  static wallet_balances = this.httpPath + '/client/wallet/balances'
  static wallet_address = this.httpPath + '/client/wallet/address'
  static wallet_lightning = this.httpPath + '/client/wallet/lightning'
  static wallet_lightning_enabled = this.httpPath + '/client/wallet/lightning-enabled'
  static lightning_refresh = this.httpPath + '/client/transaction/lightning-refresh'

  // collect
  static collect = this.httpPath + '/client/collect/collect'

  // browsing history
  static history = this.httpPath + '/client/history/history'

  // follow
  static follow = this.httpPath + '/client/follow/follow'
  static recommend_to_follow = this.httpPath + '/client/follow/recommend-to-follow'
  static follow_feed = this.httpPath + '/client/follow/feed'

  // block
  static block = this.httpPath + '/client/block/block'

  // blockchain monitoring
  static sweep_status = this.httpPath + '/client/sweep-status'

  // chat
  static chat = this.httpPath + '/client/chat/chat'
  static chat_conversation = this.httpPath + '/client/chat/chat-conversation'
  static chat_conversation_message = this.httpPath + '/client/chat/chat-conversation-message'
  static chat_conversation_message_read =
    this.httpPath + '/client/chat/chat-conversation-message-read'
  static chat_conversation_unread_count =
    this.httpPath + '/client/chat/chat-conversation-unread-count'
}
