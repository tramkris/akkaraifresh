import random

from .models import OTP

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, viewsets

from rest_framework.permissions import IsAuthenticated, AllowAny

from rest_framework_simplejwt.tokens import RefreshToken

from .models import ( 
    Category, 
    Product, 
    Cart, 
    CartItem, 
    Order, 
    OrderItem, 
    Payment, 
    Delivery, 
    Coupon,
    User,
    Address,
    Review,
    Feedback
 )

from .serializers import (
    RegisterSerializer,
    ProfileSerializer,
    CategorySerializer,
    ProductSerializer,
    CartSerializer,
    OrderSerializer,
    PaymentSerializer,
    DeliverySerializer,
    AddressSerializer
)

from django.utils import timezone

from django.db.models import Sum
from django.db.models import Count
from django.db.models import F

from django.core.mail import send_mail
from django.conf import settings

from google.oauth2 import id_token
from google.auth.transport import requests

from .whatsapp import (
    send_whatsapp_message
)

class RegisterAPIView(APIView):

    def post(self, request):

        serializer = RegisterSerializer(data=request.data)

        if serializer.is_valid():

            serializer.save()

            return Response(serializer.data)

        print(serializer.errors)

        return Response(
            serializer.errors,
            status=400
        )


class ProfileAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        serializer = ProfileSerializer(
            request.user
        )

        return Response(
            serializer.data
        )

class CategoryViewSet(
    viewsets.ModelViewSet
):

    queryset = Category.objects.all()

    serializer_class = CategorySerializer


class ProductViewSet(
    viewsets.ModelViewSet
):

    queryset = Product.objects.all()

    serializer_class = ProductSerializer

    permission_classes = [AllowAny]

class AddToCartAPIView(
    APIView
):

    permission_classes = [
        IsAuthenticated
    ]

    def post(self, request):

        cart, created = Cart.objects.get_or_create(
            user=request.user
        )

        product_id = request.data.get(
            "product_id"
        )

        quantity = request.data.get(
            "quantity",
            1
        )

        product = Product.objects.get(
            id=product_id
        )

        if product.stock_quantity <= 0:

            return Response(
                {
                    "error":
                    "Out of Stock"
                },
                status=400
            )

        item, created = CartItem.objects.get_or_create(
            cart=cart,
            product=product
        )

        if not created:

            new_quantity = (
                item.quantity +
                int(quantity)
            )

            if new_quantity > product.stock_quantity:

                return Response(
                    {
                        "error":
                        f"Only {product.stock_quantity} item(s) available."
                    },
                    status=400
                )

            item.quantity = new_quantity

        else:

            item.quantity = int(quantity)

        item.save()

        return Response(
            {"message": "Added to cart"}
        )

class CartAPIView(
    APIView
):

    permission_classes = [
        IsAuthenticated
    ]

    def get(self, request):

        cart, created = Cart.objects.get_or_create(
            user=request.user
        )

        serializer = CartSerializer(
            cart
        )

        return Response(
            serializer.data
        )

class RemoveCartItemAPIView(
    APIView
):

    permission_classes = [
        IsAuthenticated
    ]

    def delete(
        self,
        request,
        item_id
    ):

        CartItem.objects.filter(
            id=item_id
        ).delete()

        return Response(
            {
                "message":
                "Item removed"
            }
        )

class CreateOrderAPIView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def post(self, request):

        cart = Cart.objects.get(
            user=request.user
        )

        cart_items = cart.items.all()

        if not cart_items.exists():

            return Response(
                {
                    "error":
                    "Cart is empty"
                },
                status=400
            )

        delivery_address = request.data.get(
            "delivery_address",
            ""
        )

        allowed_pincodes = [
            "600097",
            "600119"
        ]

        if not any(
            pincode in delivery_address
            for pincode in allowed_pincodes
        ):

            return Response(
                {
                    "error":
                    "Currently delivery is available only in (Sholinganallur) 600119."
                },
                status=400
            )

        payment_method = request.data.get(
            "payment_method",
            "COD"
        )

        order_status = "PENDING"

        order = Order.objects.create(

            user=request.user,

            status=order_status,

            payment_method=payment_method,

            delivery_address=delivery_address

        )

        total_amount = 0

        items_text = ""

        for item in cart_items:

            if item.product.stock_quantity <= 0:

                order.delete()

                return Response(
                    {
                        "error":
                        f"{item.product.name} is Out Of Stock"
                    },
                    status=400
                )

            if item.quantity > item.product.stock_quantity:

                order.delete()

                return Response(
                    {
                        "error":
                        f"{item.product.name} has only {item.product.stock_quantity} item(s) available."
                    },
                    status=400
                )

            line_total = (
                item.product.price *
                item.quantity
            )

            items_text += (
                f"- {item.product.name} "
                f"x {item.quantity}\n"
            )

            OrderItem.objects.create(

                order=order,

                product=item.product,

                quantity=item.quantity,

                price=item.product.price,

                line_total=line_total

            )

            # Reduce stock

            item.product.stock_quantity -= (
                item.quantity
            )

            item.product.save()

            total_amount += line_total

        order.total_amount = total_amount

        order.save()

        cart_items.delete()

        try:

            send_mail(

                subject=
                f"New AkkaraiFresh Order #{order.id}",

                message=f"""
🛒 NEW AkkaraiFresh ORDER

Order ID:
{order.id}

Customer:
{request.user.first_name}

Products:
{items_text}

Total Amount:
₹{total_amount}

Payment Method:
{payment_method}

Delivery Address:
{delivery_address}
""",

                from_email=
                settings.DEFAULT_FROM_EMAIL,

                recipient_list=[
                    "akkaraifresh@gmail.com"
                ],

                fail_silently=False

            )

        except Exception as e:

            print(
                "Admin Email Error:",
                e
            )

        return Response({

            "message":
            "Order Created",

            "order_id":
            order.id,

            "total":
            total_amount

        })

class MyOrdersAPIView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def get(self, request):

        orders = Order.objects.filter(
            user=request.user
        ).order_by("-id")

        data = []

        for order in orders:

            payment = (
                Payment.objects
                .filter(order=order)
                .first()
            )

            serializer = OrderSerializer(order)

            order_data = serializer.data

            order_data["payment_status"] = (
                payment.payment_status
                if payment else None
            )

            data.append(order_data)

        return Response(data)

class OrderDetailAPIView(
    APIView
):

    permission_classes = [
        IsAuthenticated
    ]

    def get(
        self,
        request,
        order_id
    ):

        order = Order.objects.get(
            id=order_id,
            user=request.user
        )

        serializer = OrderSerializer(
            order
        )

        return Response(
            serializer.data
        )

class CreatePaymentAPIView(
    APIView
):

    permission_classes = [
        IsAuthenticated
    ]

    def post(self, request):

        order_id = request.data.get(
            "order_id"
        )

        payment_method = request.data.get(
            "payment_method"
        )

        order = Order.objects.get(
            id=order_id,
            user=request.user
        )

        payment = Payment.objects.create(

            order=order,

            payment_method=
            payment_method,

            amount=
            order.total_amount
        )

        if payment_method == "COD":

            payment.payment_status = "PENDING"

            payment.save()

        else:

            payment.payment_status = "SUCCESS"

            payment.transaction_id = (
                f"TXN-{payment.id}"
            )

        payment.save()

        return Response({

            "payment_id":
            payment.id,

            "status":
            payment.payment_status

        })

class PaymentDetailAPIView(
    APIView
):

    permission_classes = [
        IsAuthenticated
    ]

    def get(
        self,
        request,
        payment_id
    ):

        payment = Payment.objects.get(
            id=payment_id
        )

        serializer = PaymentSerializer(
            payment
        )

        return Response(
            serializer.data
        )

class CompleteCODPaymentAPIView(
    APIView
):

    def post(
        self,
        request,
        payment_id
    ):

        payment = Payment.objects.get(
            id=payment_id
        )

        payment.payment_status = "SUCCESS"

        payment.save()

        return Response({
            "message":
            "Payment Completed"
        })
    
class AssignDeliveryAPIView(
    APIView
):

    def post(self, request):

        order_id = request.data.get(
            "order_id"
        )

        partner_id = request.data.get(
            "partner_id"
        )

        order = Order.objects.get(
            id=order_id
        )

        if order.status != "CONFIRMED":

            return Response(
                {
                    "error":
                    f"Cannot assign delivery for {order.status} order."
                },
                status=400
            )

        partner = User.objects.get(
            id=partner_id,
            role="DELIVERY"
        )

        delivery, created = Delivery.objects.get_or_create(
            order=order
        )

        delivery.delivery_partner = partner

        delivery.status = "ASSIGNED"

        order.status = "PACKED"

        order.save()

        delivery.save()

        return Response({
            "message":
            "Delivery Assigned"
        })

class UpdateDeliveryStatusAPIView(
    APIView
):

    def post(
        self,
        request,
        delivery_id
    ):

        delivery = Delivery.objects.get(
            id=delivery_id
        )

        delivery.status = request.data.get(
            "status"
        )

        if delivery.status == "OUT_FOR_DELIVERY":

            delivery.order.status = (
                "OUT_FOR_DELIVERY"
            )

            delivery.order.save()

            
        if delivery.status == "DELIVERED":

            delivery.delivered_at = (
                timezone.now()
            )

            delivery.order.status = (
                "DELIVERED"
            )

            delivery.order.save()

            try:

                customer = (
                    delivery.order.user
                )

                send_mail(

                    subject=
                    f"AkkaraiFresh Order #{delivery.order.id} Delivered",

                    message=f"""
        Dear {customer.first_name},

        Your order has been delivered successfully.

        Order ID:
        {delivery.order.id}

        Amount:
        ₹{delivery.order.total_amount}

        Thank you for choosing AkkaraiFresh.

        We hope you enjoyed your order.

        Please visit My Orders and share your feedback.

        Regards,
        AkkaraiFresh Team
        """,

                    from_email=
                    settings.DEFAULT_FROM_EMAIL,

                    recipient_list=[
                        customer.email
                    ],

                    fail_silently=False

                )

                print(
                    "Delivery email sent to:",
                    customer.email
                )

            except Exception as e:

                print(
                    "Delivery Email Error:",
                    e
                )

        delivery.save()

        return Response({

            "message":
            "Status Updated"
        })

class DeliveryDetailAPIView(
    APIView
):

    def get(
        self,
        request,
        delivery_id
    ):

        delivery = Delivery.objects.get(
            id=delivery_id
        )

        serializer = DeliverySerializer(
            delivery
        )

        return Response(
            serializer.data
        )

class ApplyCouponAPIView(
    APIView
):

    permission_classes = [
        IsAuthenticated
    ]

    def post(self, request):

        order_id = request.data.get(
            "order_id"
        )

        coupon_code = request.data.get(
            "coupon_code"
        )

        order = Order.objects.get(
            id=order_id,
            user=request.user
        )

        coupon = Coupon.objects.get(
            code=coupon_code,
            active=True
        )

        now = timezone.now()

        if now < coupon.valid_from:

            return Response({
                "error":
                "Coupon not active"
            })

        if now > coupon.valid_to:

            return Response({
                "error":
                "Coupon expired"
            })

        if order.total_amount < coupon.minimum_order_amount:

            return Response({
                "error":
                "Minimum amount not met"
            })

        discount = 0

        if coupon.discount_type == "PERCENTAGE":

            discount = (
                order.total_amount *
                coupon.discount_value
            ) / 100

        else:

            discount = coupon.discount_value

        order.discount_amount = discount

        order.coupon = coupon

        order.total_amount = (
            order.total_amount -
            discount
        )

        order.save()

        return Response({

            "coupon":
            coupon.code,

            "discount":
            discount,

            "payable_amount":
            order.total_amount
        })

class DashboardReportAPIView(APIView):

    def get(self, request):

        total_orders = Order.objects.count()

        total_users = User.objects.count()

        total_products = Product.objects.count()

        total_sales = Order.objects.aggregate(
            total=Sum("total_amount")
        )["total"] or 0

        return Response({
            "total_orders": total_orders,
            "total_users": total_users,
            "total_products": total_products,
            "total_sales": total_sales
        })

class TopProductsAPIView(APIView):

    def get(self, request):

        products = (
            OrderItem.objects
            .values(
                "product__name"
            )
            .annotate(
                total_quantity=
                Sum("quantity")
            )
            .order_by(
                "-total_quantity"
            )[:10]
        )

        return Response(products)

class PaymentSummaryAPIView(APIView):

    def get(self, request):

        summary = (
            Payment.objects
            .values(
                "payment_status"
            )
            .annotate(
                count=Count("id")
            )
        )

        return Response(summary)

class DeliverySummaryAPIView(APIView):

    def get(self, request):

        summary = (
            Delivery.objects
            .values(
                "status"
            )
            .annotate(
                count=Count("id")
            )
        )

        return Response(summary)


class CustomerReportAPIView(APIView):

    def get(self, request):

        report = (
            User.objects
            .annotate(
                order_count=
                Count("order")
            )
            .values(
                "email",
                "order_count"
            )
        )

        return Response(report)


class RevenueReportAPIView(APIView):

    def get(self, request):

        revenue = (
            Order.objects
            .aggregate(
                total_revenue=
                Sum("total_amount")
            )
        )

        return Response(revenue)

class GenerateOTPAPIView(
    APIView
):

    def post(self, request):

        mobile = request.data.get(
            "mobile"
        )

        otp = str(
            random.randint(
                100000,
                999999
            )
        )

        OTP.objects.create(
            mobile=mobile,
            otp=otp
        )

        print(
            f"OTP for {mobile} = {otp}"
        )

        return Response({
            "message":
            "OTP Sent"
        })
    

class VerifyOTPAPIView(
    APIView
):

    def post(self, request):

        mobile = request.data.get(
            "mobile"
        )

        otp = request.data.get(
            "otp"
        )

        otp_record = OTP.objects.filter(
            mobile=mobile,
            otp=otp,
            is_used=False
        ).order_by(
            "-created_at"
        ).first()

        if not otp_record:

            return Response(
                {
                    "error":
                    "Invalid OTP"
                },
                status=400
            )

        user = User.objects.filter(
            mobile=mobile
        ).first()

        if not user:

            user = User.objects.create(
                mobile=mobile,

                email=f"{mobile}@customer.AkkaraiFresh.com",

                first_name=mobile,

                last_name="",

                role="CUSTOMER"
            )

        otp_record.is_used = True
        otp_record.save()

        refresh = (
            RefreshToken.for_user(
                user
            )
        )

        return Response({

            "access": str(refresh.access_token),

            "refresh": str(refresh),

            "user": {

                "id": user.id,

                "first_name": user.first_name,

                "last_name": user.last_name,

                "mobile": user.mobile,

                "email": user.email,

                "role": user.role
            }
        })

class RemoveCartItemAPIView(APIView):

    def post(self, request):

        item_id = request.data.get(
            "item_id"
        )

        CartItem.objects.filter(
            id=item_id
        ).delete()

        return Response({
            "message":
            "Item Removed"
        })

class DecreaseCartItemAPIView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def post(self, request):

        product_id = request.data.get(
            "product_id"
        )

        item = CartItem.objects.get(
            cart__user=request.user,
            product_id=product_id
        )

        if item.quantity > 1:

            item.quantity -= 1

            item.save()

        else:

            item.delete()

        return Response({
            "message": "Updated"
        })


class AddressListCreateAPIView(
    APIView
):

    permission_classes = [
        IsAuthenticated
    ]

    def get(self, request):

        addresses = Address.objects.filter(
            user=request.user
        )

        serializer = AddressSerializer(
            addresses,
            many=True
        )

        return Response(
            serializer.data
        )

    def post(self, request):

        pincode = request.data.get(
            "pincode"
        )

        allowed_pincodes = [
            "600119"
        ]

        if pincode not in allowed_pincodes:

            return Response(
                {
                    "error":
                    "Currently we deliver only to (Sholinganallur) 600119."
                },
                status=400
            )

        serializer = AddressSerializer(
            data=request.data
        )

        if serializer.is_valid():

            serializer.save(
                user=request.user
            )

            return Response(
                serializer.data
            )

        return Response(
            serializer.errors,
            status=400
        )

class DeleteAddressAPIView(
    APIView
):

    permission_classes = [
        IsAuthenticated
    ]

    def delete(
        self,
        request,
        address_id
    ):

        Address.objects.filter(
            id=address_id,
            user=request.user
        ).delete()

        return Response({

            "message":
            "Address Deleted"

        })

class UpdateAddressAPIView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def put(
        self,
        request,
        address_id
    ):

        address = Address.objects.get(
            id=address_id,
            user=request.user
        )

        serializer = AddressSerializer(
            address,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():

            serializer.save()

            return Response(
                serializer.data
            )

        return Response(
            serializer.errors,
            status=400
        )

class AssignedOrdersAPIView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def get(self, request):

        deliveries = Delivery.objects.filter(
            delivery_partner=request.user
        ).order_by("-created_at")

        data = []

        for delivery in deliveries:

            order = delivery.order

            data.append({

                "id": delivery.id,

                "order_id": order.id,

                "status": delivery.status,

                "customer_name":
                    order.user.first_name,

                "mobile":
                    order.user.mobile,

                "address":
                    order.delivery_address,

                "items": [
                    {
                        "id": item.id,
                        "product_name":
                            item.product.name,
                        "quantity":
                            item.quantity
                    }
                    for item in order.items.all()
                ]

            })

        return Response(data)

class IncreaseCartItemAPIView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def post(self, request):

        product_id = request.data.get(
            "product_id"
        )

        item = CartItem.objects.get(
            cart__user=request.user,
            product_id=product_id
        )

        if (
            item.quantity >=
            item.product.stock_quantity
        ):

            return Response(
                {
                    "error":
                    "Maximum stock reached"
                },
                status=400
            )

        item.quantity += 1

        item.save()

        return Response({
            "message": "Quantity Increased"
        })

class GoogleLoginAPIView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        token = request.data.get(
            "token"
        )

        try:

            info = id_token.verify_oauth2_token(
                token,
                requests.Request()
            )

            email = info["email"]

            user = User.objects.filter(
                email=email
            ).first()

            if not user:

                user = User.objects.create(

                    email=email,

                    first_name=info.get(
                        "given_name",
                        ""
                    ),

                    last_name=info.get(
                        "family_name",
                        ""
                    ),

                    role="CUSTOMER"

                )

            refresh = (
                RefreshToken.for_user(
                    user
                )
            )

            return Response({

                "access":
                    str(
                        refresh.access_token
                    ),

                "refresh":
                    str(refresh),

                "user": {

                    "id":
                        user.id,

                    "first_name":
                        user.first_name,

                    "email":
                        user.email,

                    "role":
                        user.role

                }

            })

        except Exception as e:

            return Response({

                "error":
                str(e)

            }, status=400)

class DeliveryPartnersAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        partners = User.objects.filter(
            role="DELIVERY"
        )

        data = []

        for partner in partners:

            data.append({

                "id": partner.id,

                "first_name": partner.first_name,

                "mobile": partner.mobile,

                "email": partner.email

            })

        return Response(data)

class AdminOrdersAPIView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def get(self, request):

        orders = (
            Order.objects
            .all()
            .order_by("-id")
        )

        data = []

        for order in orders:

            payment = (
                Payment.objects
                .filter(order=order)
                .first()
            )

            review = Review.objects.filter(
                order=order
            ).first()

            feedback = Feedback.objects.filter(
                order=order
            ).first()

            data.append({

                "id":
                    order.id,

                "customer_name":
                    order.user.first_name,

                "status":
                    order.status,

                "payment_id":
                    payment.id
                    if payment
                    else None,

                "payment_method":
                    payment.payment_method
                    if payment
                    else "",

                "payment_status":
                    payment.payment_status
                    if payment
                    else "",

                "total_amount":
                    order.total_amount,

                "delivery_address":
                    order.delivery_address,

                "rating":
                    review.rating
                    if review
                    else None,

                "review":
                    review.comment
                    if review
                    else "",

                "feedback":
                    feedback.comments
                    if feedback
                    else "" 

            })

        return Response(data)

from django.core.mail import send_mail
from django.conf import settings

class CancelOrderAPIView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def post(
        self,
        request,
        order_id
    ):

        try:

            order = Order.objects.get(
                id=order_id,
                user=request.user
            )

        except Order.DoesNotExist:

            return Response(
                {
                    "error":
                    "Order not found"
                },
                status=404
            )

        if order.status not in [
            "CONFIRMED",
            "PENDING"
        ]:

            return Response(
                {
                    "error":
                    "Order cannot be cancelled"
                },
                status=400
            )

        payment = Payment.objects.filter(
            order=order
        ).first()

        refund_status = "N/A"

        if payment:

            if (
                payment.payment_method == "UPI"
                and
                payment.payment_status == "SUCCESS"
            ):

                payment.payment_status = (
                    "REFUND_PENDING"
                )

                payment.save()

                refund_status = (
                    "REFUND_PENDING"
                )

        # Restore stock

        for item in order.items.all():

            product = item.product

            product.stock_quantity += (
                item.quantity
            )

            product.save()
                
        order.status = "CANCELLED"

        order.save()

        try:

            # Admin Email

            send_mail(

                subject=
                f"Order #{order.id} Cancelled",

                message=f"""
CUSTOMER CANCELLED ORDER

Order ID:
{order.id}

Customer:
{request.user.first_name}

Email:
{request.user.email}

Amount:
₹{order.total_amount}

Payment Method:
{payment.payment_method if payment else 'N/A'}

Refund Status:
{refund_status}

Delivery Address:
{order.delivery_address}

Status:
CANCELLED
""",

                from_email=
                settings.DEFAULT_FROM_EMAIL,

                recipient_list=[
                    "akkaraifresh@gmail.com"
                ],

                fail_silently=False

            )

            # Customer Email

            send_mail(

                subject=
                f"AkkaraiFresh Order #{order.id} Cancelled",

                message=f"""
Dear {request.user.first_name},

Your order has been cancelled successfully.

Order ID:
{order.id}

Amount:
₹{order.total_amount}

Payment Method:
{payment.payment_method if payment else 'N/A'}

Refund Status:
{refund_status}

If the payment was made through UPI,
the refund will be processed shortly.

Thank you for choosing
AkkaraiFresh.
""",

                from_email=
                settings.DEFAULT_FROM_EMAIL,

                recipient_list=[
                    request.user.email
                ],

                fail_silently=False

            )

        except Exception as e:

            print(
                "Cancellation Email Error:",
                e
            )

        return Response({

            "message":
            "Order Cancelled Successfully",

            "refund_status":
            refund_status

        })

class AdminCancelOrderAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, order_id):

        if request.user.role != "ADMIN":
            return Response(
                {"error": "Access denied"},
                status=403
            )

        try:
            order = Order.objects.get(id=order_id)

        except Order.DoesNotExist:
            return Response(
                {"error": "Order not found"},
                status=404
            )

        if order.status in [
            "DELIVERED",
            "CANCELLED"
        ]:
            return Response(
                {
                    "error":
                    f"Cannot cancel {order.status} order"
                },
                status=400
            )

        payment = Payment.objects.filter(
            order=order
        ).first()

        refund_status = "N/A"

        if payment:
            if (
                payment.payment_method == "UPI"
                and payment.payment_status == "SUCCESS"
            ):
                payment.payment_status = (
                    "REFUND_PENDING"
                )
                payment.save()

                refund_status = (
                    "REFUND_PENDING"
                )

        # Restore stock
        for item in order.items.all():

            product = item.product

            product.stock_quantity += (
                item.quantity
            )

            product.save()

        order.status = "CANCELLED"
        order.save()

        try:

            send_mail(
                subject=f"Order #{order.id} Cancelled By Admin",

                message=f"""
Dear {order.user.first_name},

Your order has been cancelled by AkkaraiFresh.

Order ID: {order.id}

Amount: ₹{order.total_amount}

Refund Status: {refund_status}

Thank you,
AkkaraiFresh
""",

                from_email=settings.DEFAULT_FROM_EMAIL,

                recipient_list=[
                    order.user.email
                ],

                fail_silently=False
            )

        except Exception as e:
            print(
                "Admin Cancel Email Error:",
                e
            )

        return Response({
            "message":
            "Order Cancelled Successfully",
            "refund_status":
            refund_status
        })

class RefundPaymentAPIView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def post(
        self,
        request,
        payment_id
    ):

        if request.user.role != "ADMIN":

            return Response(
                {
                    "error":
                    "Access denied"
                },
                status=403
            )

        payment = Payment.objects.get(
            id=payment_id
        )

        if payment.payment_status != "REFUND_PENDING":

            return Response(
                {
                    "error":
                    "Refund not required"
                },
                status=400
            )

        payment.payment_status = "REFUNDED"

        payment.save()

        customer = payment.order.user

        try:

            print(
                "Sending refund email to:",
                customer.email
            )

            send_mail(

                subject=
                f"AkkaraiFresh Refund Processed - Order #{payment.order.id}",

                message=f"""
Dear {customer.first_name},

Your refund has been processed successfully.

Order ID:
{payment.order.id}

Refund Amount:
₹{payment.amount}

Payment Method:
{payment.payment_method}

Refund Status:
REFUNDED

The refunded amount should reflect in your account shortly.

Thank you for choosing AkkaraiFresh.

Regards,
AkkaraiFresh Team
""",

                from_email=
                settings.DEFAULT_FROM_EMAIL,

                recipient_list=[
                    customer.email
                ],

                fail_silently=False

            )

            print(
                "Refund email sent successfully"
            )

        except Exception as e:

            print(
                "Refund Email Error:",
                e
            )

        return Response({
            "message":
            "Refund Completed"
        })

class ConfirmOrderAPIView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def post(
        self,
        request,
        order_id
    ):

        if request.user.role != "ADMIN":

            return Response(
                {
                    "error":
                    "Access denied"
                },
                status=403
            )

        order = Order.objects.get(
            id=order_id
        )

        print(
            "Before:",
            order.status
        )

        order.status = "CONFIRMED"

        order.save()

        try:

            send_mail(

                subject=
                f"AkkaraiFresh Order #{order.id} Confirmed",

                message=f"""
        Dear {order.user.first_name},

        Your order has been confirmed.

        Order ID:
        {order.id}

        We have started processing your order.

        Thank you for choosing AkkaraiFresh.

        Regards,
        AkkaraiFresh Team
        """,

                from_email=
                settings.DEFAULT_FROM_EMAIL,

                recipient_list=[
                    order.user.email
                ],

                fail_silently=False

            )

        except Exception as e:

            print(
                "Order Confirmation Email Error:",
                e
            )

        print(
            "After:",
            order.status
        )

        return Response({
            "message":
            "Order Confirmed"
        })

class SubmitReviewAPIView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def post(
        self,
        request,
        order_id
    ):

        order = Order.objects.get(
            id=order_id,
            user=request.user
        )

        if order.status != "DELIVERED":

            return Response(
                {
                    "error":
                    "Review allowed only after delivery."
                },
                status=400
            )

        if Review.objects.filter(
            order=order
        ).exists():

            return Response(
                {
                    "error":
                    "Review already submitted."
                },
                status=400
            )

        Review.objects.create(

            order=order,

            user=request.user,

            rating=request.data.get(
                "rating"
            ),

            comment=request.data.get(
                "comment"
            )

        )

        return Response({

            "message":
            "Review submitted"

        })

class SubmitFeedbackAPIView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def post(
        self,
        request,
        order_id
    ):

        order = Order.objects.get(
            id=order_id,
            user=request.user
        )

        if order.status != "DELIVERED":

            return Response(
                {
                    "error":
                    "Feedback allowed only after delivery"
                },
                status=400
            )

        Feedback.objects.update_or_create(

            order=order,

            defaults={
                "user":
                    request.user,

                "comments":
                    request.data.get(
                        "comments"
                    )
            }

        )

        return Response({
            "message":
            "Thank you for your feedback"
        })
