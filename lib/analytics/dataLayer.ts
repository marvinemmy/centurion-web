// Typed GA4 / GTM data layer events — no `any`, no `@ts-ignore`

export interface GA4Item {
  item_id: string
  item_name: string
  item_category?: string
  item_variant?: string
  price?: number
  quantity?: number
  currency?: string
  coupon?: string
  discount?: number
  index?: number
  item_list_id?: string
  item_list_name?: string
}

interface BaseEvent { event: string }

export interface PageViewEvent extends BaseEvent {
  event: 'page_view'
  page_title?: string
  page_location?: string
  page_type?: 'home' | 'course' | 'blog' | 'podcast' | 'pricing' | 'checkout' | 'dashboard' | string
  content_category?: string
  user_id?: string
}

export interface ViewItemEvent extends BaseEvent {
  event: 'view_item'
  ecommerce: { currency: string; value: number; items: GA4Item[] }
}

export interface ViewItemListEvent extends BaseEvent {
  event: 'view_item_list'
  ecommerce: { item_list_id?: string; item_list_name?: string; items: GA4Item[] }
}

export interface SelectItemEvent extends BaseEvent {
  event: 'select_item'
  ecommerce: { item_list_id?: string; item_list_name?: string; items: [GA4Item] }
}

export interface AddToCartEvent extends BaseEvent {
  event: 'add_to_cart'
  ecommerce: { currency: string; value: number; items: GA4Item[] }
}

export interface BeginCheckoutEvent extends BaseEvent {
  event: 'begin_checkout'
  ecommerce: { currency: string; value: number; coupon?: string; items: GA4Item[] }
}

export interface AddPaymentInfoEvent extends BaseEvent {
  event: 'add_payment_info'
  ecommerce: { currency: string; value: number; payment_type: string; items: GA4Item[] }
}

export interface PurchaseEvent extends BaseEvent {
  event: 'purchase'
  ecommerce: {
    transaction_id: string
    value: number
    currency: string
    tax?: number
    shipping?: number
    coupon?: string
    items: GA4Item[]
  }
}

export interface GenerateLeadEvent extends BaseEvent {
  event: 'generate_lead'
  value?: number
  currency?: string
  form_id?: string
  form_name?: string
}

export interface SignUpEvent extends BaseEvent {
  event: 'sign_up'
  method?: string
}

export interface LoginEvent extends BaseEvent {
  event: 'login'
  method?: string
}

export interface SearchEvent extends BaseEvent {
  event: 'search'
  search_term: string
}

export interface FormStartEvent extends BaseEvent {
  event: 'form_start'
  form_id: string
  form_name?: string
}

export interface FormSubmitEvent extends BaseEvent {
  event: 'form_submit'
  form_id: string
  form_name?: string
  value?: number
}

export interface FileDownloadEvent extends BaseEvent {
  event: 'file_download'
  file_name: string
  file_extension: string
  link_url: string
}

export interface OutboundClickEvent extends BaseEvent {
  event: 'click'
  link_url: string
  link_text?: string
  outbound: true
}

export interface EcommerceResetEvent extends BaseEvent {
  ecommerce: null
}

export type DataLayerEvent =
  | PageViewEvent
  | ViewItemEvent
  | ViewItemListEvent
  | SelectItemEvent
  | AddToCartEvent
  | BeginCheckoutEvent
  | AddPaymentInfoEvent
  | PurchaseEvent
  | GenerateLeadEvent
  | SignUpEvent
  | LoginEvent
  | SearchEvent
  | FormStartEvent
  | FormSubmitEvent
  | FileDownloadEvent
  | OutboundClickEvent
  | EcommerceResetEvent
  | (BaseEvent & Record<string, unknown>)
