from django.urls import path

from rest_framework.routers import DefaultRouter

from rest_framework.views import APIView

from rest_framework.response import Response

from .views import (
    AddToCartAPIView,
    AdminCancelOrderAPIView,
    AdminOrdersAPIView,
    AssignedOrdersAPIView,
    CancelOrderAPIView,
    CartAPIView,
    ConfirmOrderAPIView,
    CreatePaymentAPIView,
    DecreaseCartItemAPIView,
    DeliveryPartnersAPIView,
    GenerateOTPAPIView,
    GoogleLoginAPIView,
    IncreaseCartItemAPIView,
    PaymentDetailAPIView,
    RefundPaymentAPIView,
    RegisterAPIView,
    ProfileAPIView,
    CategoryViewSet,
    ProductViewSet,
    RemoveCartItemAPIView,
    CreateOrderAPIView,
    MyOrdersAPIView,
    OrderDetailAPIView,
    CreatePaymentAPIView,
    PaymentDetailAPIView,
    CompleteCODPaymentAPIView,
    AssignDeliveryAPIView,
    DeliveryDetailAPIView,
    SubmitFeedbackAPIView,
    SubmitReviewAPIView,
    UpdateAddressAPIView,
    UpdateDeliveryStatusAPIView,
    ApplyCouponAPIView,
    DashboardReportAPIView,
    TopProductsAPIView,
    PaymentSummaryAPIView,
    DeliverySummaryAPIView,
    CustomerReportAPIView,
    RevenueReportAPIView,
    GenerateOTPAPIView,
    VerifyOTPAPIView,
    AddressListCreateAPIView,
    DeleteAddressAPIView
)

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView
)

router = DefaultRouter()

router.register(
    r'categories',
    CategoryViewSet,
    basename='categories'
)

router.register(
    r'products',
    ProductViewSet,
    basename='products'
)

urlpatterns = [

    path(
        'register/',
        RegisterAPIView.as_view(),
        name='register'
    ),

    path(
        'login/',
        TokenObtainPairView.as_view(),
        name='login'
    ),

    path(
        'refresh/',
        TokenRefreshView.as_view(),
        name='refresh'
    ),

    path(
        'profile/',
        ProfileAPIView.as_view()
    ),

    path(
        'cart/add/',
         AddToCartAPIView.as_view()
    ),

    path(
        'cart/',
        CartAPIView.as_view()
    ),

    path(
        'cart/remove/<int:item_id>/',
        RemoveCartItemAPIView.as_view()
    ),

    path(
        'orders/create/',
        CreateOrderAPIView.as_view()
    ),

    path(
        'orders/',
        MyOrdersAPIView.as_view()
    ),

    path(
        'orders/<int:order_id>/',
        OrderDetailAPIView.as_view()
    ),

    path(
        'payments/create/',
        CreatePaymentAPIView.as_view()
    ),

    path(
        'payments/<int:payment_id>/',
        PaymentDetailAPIView.as_view()
    ),

    path(
        'payments/complete/<int:payment_id>/',
        CompleteCODPaymentAPIView.as_view()
    ),

    path(
        'delivery/assign/',
         AssignDeliveryAPIView.as_view()
    ),

    path(
        'delivery/<int:delivery_id>/',
        DeliveryDetailAPIView.as_view()
    ),

    path(
        'delivery/update/<int:delivery_id>/',
        UpdateDeliveryStatusAPIView.as_view()
    ),

    path(
        'coupons/apply/',
        ApplyCouponAPIView.as_view()
    ),

    path(
        'reports/dashboard/',
         DashboardReportAPIView.as_view()
    ),

    path(
        'reports/top-products/',
        TopProductsAPIView.as_view()
    ),

    path(
        'reports/payments/',
        PaymentSummaryAPIView.as_view()
    ),

    path(
        'reports/delivery/',
        DeliverySummaryAPIView.as_view()
    ),

    path(
        'reports/customers/',
        CustomerReportAPIView.as_view()
    ),

    path(
        'reports/revenue/',
        RevenueReportAPIView.as_view()
    ),

    path(
        "generate-otp/",
        GenerateOTPAPIView.as_view()
    ),

    path(
        "verify-otp/",
        VerifyOTPAPIView.as_view()
    ),

    path(
        "cart/increase/",
        IncreaseCartItemAPIView.as_view()
    ),

    path(
        "cart/decrease/",
        DecreaseCartItemAPIView.as_view()
    ),

    path(
        "addresses/",
        AddressListCreateAPIView.as_view()
    ),

    path(
        "addresses/<int:address_id>/",
        DeleteAddressAPIView.as_view()
    ),

    path(
        "addresses/update/<int:address_id>/",
        UpdateAddressAPIView.as_view()
    ),

    path(
        "delivery/orders/",
        AssignedOrdersAPIView.as_view()
    ),

    path(
        "google-login/",
        GoogleLoginAPIView.as_view()
    ),

    path(
        "delivery-partners/",
        DeliveryPartnersAPIView.as_view()
    ),

    path(
        "orders/admin/",
        AdminOrdersAPIView.as_view()
    ),

    path(
        "orders/<int:order_id>/cancel/",
        CancelOrderAPIView.as_view()
    ),

    path(
        "admin/orders/<int:order_id>/cancel/",
        AdminCancelOrderAPIView.as_view()
    ),

    path(
        "payments/<int:payment_id>/refund/",
        RefundPaymentAPIView.as_view()
    ),

    path(
        "orders/<int:order_id>/confirm-payment/",
        ConfirmOrderAPIView.as_view()
    ),

    path(
        "orders/<int:order_id>/review/",
        SubmitReviewAPIView.as_view()
    ),

    path(
        "orders/<int:order_id>/feedback/",
        SubmitFeedbackAPIView.as_view()
    ),

]

urlpatterns += router.urls