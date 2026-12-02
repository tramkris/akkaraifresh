from rest_framework import serializers
from .models import Feedback, Review, User, Category, Product, Cart, CartItem, Order, OrderItem, Payment, Delivery, Coupon, Address


class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True
    )

    class Meta:
        model = User
        fields = [
            'id',
            'first_name',
            'last_name',
            'email',
            'mobile',
            'password'
        ]

    def create(self, validated_data):

        password = validated_data.pop('password')

        user = User(**validated_data)

        user.set_password(password)

        user.save()

        return user


class ProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = [
            'id',
            'first_name',
            'last_name',
            'email',
            'mobile',
            'role'
        ]

class CategorySerializer(
    serializers.ModelSerializer
):

    class Meta:
        model = Category
        fields = '__all__'

class ProductSerializer(
    serializers.ModelSerializer
):

    category_name = serializers.CharField(
        source='category.name',
        read_only=True
    )

    class Meta:
        model = Product

        fields = '__all__'

class CartItemSerializer(
    serializers.ModelSerializer
):

    product_name = serializers.CharField(
        source='product.name',
        read_only=True
    )

    line_total = serializers.SerializerMethodField()

    class Meta:

        model = CartItem

        fields = [
            'id',
            'product',
            'product_name',
            'quantity',
            'line_total'
        ]

    def get_line_total(self, obj):

        return obj.product.price * obj.quantity

class CartSerializer(
    serializers.ModelSerializer
):

    items = CartItemSerializer(
        many=True,
        read_only=True  
    )

    class Meta:

        model = Cart

        fields = [
            'id',
            'user',
            'items'
        ]


class OrderItemSerializer(
    serializers.ModelSerializer
):

    product_name = serializers.CharField(
        source="product.name",
        read_only=True
    )

    class Meta:

        model = OrderItem

        fields = [
            "id",
            "product_name",
            "quantity",
            "price",
            "line_total"
        ]


class OrderSerializer(
    serializers.ModelSerializer
):

    items = OrderItemSerializer(
        many=True,
        read_only=True
    )

    class Meta:

        model = Order

        fields = "__all__"


class PaymentSerializer(
    serializers.ModelSerializer
):

    class Meta:

        model = Payment

        fields = "__all__"

class DeliverySerializer(
    serializers.ModelSerializer
):

    class Meta:

        model = Delivery

        fields = "__all__"


class CouponSerializer(
    serializers.ModelSerializer
):

    class Meta:

        model = Coupon

        fields = "__all__"


class GenerateOTPSerializer(
    serializers.Serializer
):
    mobile = serializers.CharField(
        max_length=10
    )


class VerifyOTPSerializer(
    serializers.Serializer
):
    mobile = serializers.CharField(
        max_length=10
    )

    otp = serializers.CharField(
        max_length=6
    )
    

class AddressSerializer(
    serializers.ModelSerializer
):

    class Meta:

        model = Address

        fields = "__all__"

        read_only_fields = [
            "user"
        ]

class ReviewSerializer(
    serializers.ModelSerializer
):

    class Meta:

        model = Review

        fields = "__all__"

class FeedbackSerializer(
    serializers.ModelSerializer
):

    class Meta:

        model = Feedback

        fields = "__all__"