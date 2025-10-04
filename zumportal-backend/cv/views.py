from django.contrib.auth import get_user_model

User = get_user_model()

from django.shortcuts import render
from rest_framework.decorators import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from authentication.models import User
from cv.models import CV
from .serializers import CVSerializer
# Create your views here.

#Experiences
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from cv.models import Experience
from .serializers import ExperienceSerializer

#Education
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from .models import LANGUAGE_LEVEL_CHOICES, Education
from .serializers import EducationSerializer

#Certification
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from .models import Certification
from .serializers import CertificationSerializer

#Training
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from .models import Training
from .serializers import TrainingSerializer

#Training
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from .models import DigitalCompetencie
from .serializers import DigitalCompetencieSerializer

#Language
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from .models import Language
from .serializers import LanguageSerializer

#Skill
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from .models import Skill
from .serializers import SkillSerializer




class CVAPI(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, format=None, *args, **kwargs):
        user_id = self.kwargs.get('userid')
        data = request.data

        try:
            user = User.objects.get(pk=user_id)
        except User.DoesNotExist:
            return Response({"error": "User not found."}, status=status.HTTP_404_NOT_FOUND)

        if CV.objects.filter(user=user).exists():
            return Response({"error": "CV already exists for this user."}, status=status.HTTP_400_BAD_REQUEST)

        serializer = CVSerializer(data=data)
        if serializer.is_valid():
            serializer.save(user=user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST) 

        
    def get(self, request, format=None, *args, **kwargs):

        user_id = self.kwargs.get('userid')

        if user_id:
            try:
                cv = CV.objects.get(user=user_id)
                customer_serializer = CVSerializer(cv, context={'request': request})
                return Response(customer_serializer.data, status=status.HTTP_200_OK)
            except CV.DoesNotExist:
                return Response({'error': 'CV not found'}, status=status.HTTP_404_NOT_FOUND)

    
    def delete(self, request, format=None, *args, **kwargs):
        user_id = self.kwargs.get('userid')

        if user_id:
            try:
                cv = CV.objects.get(user=user_id)
                cv.delete()
                return Response({'message': 'CV deleted successfully.'}, status=status.HTTP_204_NO_CONTENT)
            except CV.DoesNotExist:
                return Response({'error': 'CV not found'}, status=status.HTTP_404_NOT_FOUND)
            


    def put(self, request, format=None, *args, **kwargs):
        
        user_id = self.kwargs.get('userid')

        try:
            user = User.objects.get(pk=user_id)
        except User.DoesNotExist:
            return Response({"error": "User not found."}, status=status.HTTP_404_NOT_FOUND)


        try:
            cv = CV.objects.get(user=user_id)
        except CV.DoesNotExist:
            serializer = CVSerializer(data=request.data)
            if serializer.is_valid():
                serializer.save(user=user)
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            

        serializer = CVSerializer(cv, data=request.data, partial=True)  # use partial=True to allow partial updates
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    



class ExperienceAPI(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, format=None, *args, **kwargs):
        user_id = self.kwargs.get('userid')
        data = request.data

        try:
            cv = CV.objects.get(user__id=user_id)
        except CV.DoesNotExist:
            return Response({"error": "CV not found for this user."}, status=status.HTTP_404_NOT_FOUND)
        
        serializer = ExperienceSerializer(data=data)
        if serializer.is_valid():
            serializer.save(cv=cv)  # assuming Experience has a ForeignKey to User
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def get(self, request, format=None, *args, **kwargs):
        user_id = self.kwargs.get('userid')

        try:
            experiences = Experience.objects.filter(cv__user__id=user_id)
        except Experience.DoesNotExist:
            return Response({"error": "Experiences not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = ExperienceSerializer(experiences, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request, format=None, *args, **kwargs):
        experience_id = self.kwargs.get('experienceid')

        try:
            experience = Experience.objects.get(pk=experience_id)
        except Experience.DoesNotExist:
            return Response({'error': 'Experience not found'}, status=status.HTTP_404_NOT_FOUND)

        serializer = ExperienceSerializer(experience, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, format=None, *args, **kwargs):
        experience_id = self.kwargs.get('experienceid')
        print("DELETE request for experience_id =", experience_id)

        try:
            experience = Experience.objects.get(pk=experience_id)
            experience.delete()
            return Response({'message': 'Experience deleted successfully.'}, status=status.HTTP_204_NO_CONTENT)
        except Experience.DoesNotExist:
            return Response({'error': 'Experience not found'}, status=status.HTTP_404_NOT_FOUND)

        

class EducationAPI(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, format=None, *args, **kwargs):
        user_id = self.kwargs.get('userid')
        data = request.data

        try:
            cv = CV.objects.get(user__id=user_id)
        except CV.DoesNotExist:
            return Response({"error": "CV not found for this user."}, status=status.HTTP_404_NOT_FOUND)
        
        serializer = EducationSerializer(data=data)
        if serializer.is_valid():
            serializer.save(cv=cv)  # assuming Education has a ForeignKey to User
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def get(self, request, format=None, *args, **kwargs):
        user_id = self.kwargs.get('userid')

        try:
            educations = Education.objects.filter(cv__user__id=user_id)
        except Education.DoesNotExist:
            return Response({"error": "Education not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = EducationSerializer(educations, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request, format=None, *args, **kwargs):
        education_id = self.kwargs.get('educationid')

        try:
            education = Education.objects.get(pk=education_id)
        except Education.DoesNotExist:
            return Response({'error': 'Education not found'}, status=status.HTTP_404_NOT_FOUND)

        serializer = EducationSerializer(education, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, format=None, *args, **kwargs):
        education_id = self.kwargs.get('educationid')
        print("DELETE request for education_id =", education_id)

        try:
            education = Education.objects.get(pk=education_id)
            education.delete()
            return Response({'message': 'Education deleted successfully.'}, status=status.HTTP_204_NO_CONTENT)
        except Education.DoesNotExist:
            return Response({'error': 'Education not found'}, status=status.HTTP_404_NOT_FOUND)
        


class CertificationAPI(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, format=None, *args, **kwargs):
        user_id = self.kwargs.get('userid')
        data = request.data

        try:
            cv = CV.objects.get(user__id=user_id)
        except CV.DoesNotExist:
            return Response({"error": "CV not found for this user."}, status=status.HTTP_404_NOT_FOUND)
        
        serializer = CertificationSerializer(data=data)
        if serializer.is_valid():
            serializer.save(cv=cv)  # assuming Certification has a ForeignKey to User
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def get(self, request, format=None, *args, **kwargs):
        user_id = self.kwargs.get('userid')

        try:
            certifications = Certification.objects.filter(cv__user__id=user_id)
        except Certification.DoesNotExist:
            return Response({"error": "Certification not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = CertificationSerializer(certifications, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request, format=None, *args, **kwargs):
        certification_id = self.kwargs.get('certificationid')

        try:
            certification = Certification.objects.get(pk=certification_id)
        except Certification.DoesNotExist:
            return Response({'error': 'Certification not found'}, status=status.HTTP_404_NOT_FOUND)

        serializer = CertificationSerializer(certification, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, format=None, *args, **kwargs):
        certification_id = self.kwargs.get('certificationid')
        print("DELETE request for certification_id =", certification_id)

        try:
            certification = Certification.objects.get(pk=certification_id)
            certification.delete()
            return Response({'message': 'Certification deleted successfully.'}, status=status.HTTP_204_NO_CONTENT)
        except Certification.DoesNotExist:
            return Response({'error': 'Certification not found'}, status=status.HTTP_404_NOT_FOUND)
        



class TrainingAPI(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, format=None, *args, **kwargs):
        user_id = self.kwargs.get('userid')
        data = request.data

        try:
            cv = CV.objects.get(user__id=user_id)
        except CV.DoesNotExist:
            return Response({"error": "CV not found for this user."}, status=status.HTTP_404_NOT_FOUND)
        
        serializer = TrainingSerializer(data=data)
        if serializer.is_valid():
            serializer.save(cv=cv)  # assuming Training has a ForeignKey to User
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def get(self, request, format=None, *args, **kwargs):
        user_id = self.kwargs.get('userid')

        try:
            trainings = Training.objects.filter(cv__user__id=user_id)
        except Training.DoesNotExist:
            return Response({"error": "Training not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = TrainingSerializer(trainings, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request, format=None, *args, **kwargs):
        training_id = self.kwargs.get('trainingid')

        try:
            training = Training.objects.get(pk=training_id)
        except Training.DoesNotExist:
            return Response({'error': 'Training not found'}, status=status.HTTP_404_NOT_FOUND)

        serializer = TrainingSerializer(training, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, format=None, *args, **kwargs):
        training_id = self.kwargs.get('trainingid')
        print("DELETE request for training_id =", training_id)

        try:
            training = Training.objects.get(pk=training_id)
            training.delete()
            return Response({'message': 'Training deleted successfully.'}, status=status.HTTP_204_NO_CONTENT)
        except Training.DoesNotExist:
            return Response({'error': 'Training not found'}, status=status.HTTP_404_NOT_FOUND)
        




class DigitalCompetencieAPI(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, format=None, *args, **kwargs):
        user_id = self.kwargs.get('userid')
        data = request.data

        try:
            cv = CV.objects.get(user__id=user_id)
        except CV.DoesNotExist:
            return Response({"error": "CV not found for this user."}, status=status.HTTP_404_NOT_FOUND)
        
        serializer = DigitalCompetencieSerializer(data=data)
        if serializer.is_valid():
            serializer.save(cv=cv)  # assuming DigitalCompetencie has a ForeignKey to User
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def get(self, request, format=None, *args, **kwargs):
        user_id = self.kwargs.get('userid')

        try:
            digitalcompetencies = DigitalCompetencie.objects.filter(cv__user__id=user_id)
        except DigitalCompetencie.DoesNotExist:
            return Response({"error": "Digitalcompetencie not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = DigitalCompetencieSerializer(digitalcompetencies, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request, format=None, *args, **kwargs):
        digitalcompetencie_id = self.kwargs.get('digitalcompetencieid')

        try:
            digitalcompetencie = DigitalCompetencie.objects.get(pk=digitalcompetencie_id)
        except DigitalCompetencie.DoesNotExist:
            return Response({'error': 'Digitalcompetencie not found'}, status=status.HTTP_404_NOT_FOUND)

        serializer = DigitalCompetencieSerializer(digitalcompetencie, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    

    def delete(self, request, format=None, *args, **kwargs):
        digitalcompetencie_id = self.kwargs.get('digitalcompetencieid')
        print("DELETE request for digitalcompetencie_id =", digitalcompetencie_id)

        try:
            digitalcompetencie = DigitalCompetencie.objects.get(pk=digitalcompetencie_id)
            digitalcompetencie.delete()
            return Response({'message': 'Digitalcompetencie deleted successfully.'}, status=status.HTTP_204_NO_CONTENT)
        except DigitalCompetencie.DoesNotExist:
            return Response({'error': 'Digitalcompetencie not found'}, status=status.HTTP_404_NOT_FOUND)
        

class LanguageLevelsApi(APIView):
    permission_classes = [IsAuthenticated]  

    def get(self, request):
        levels = [label for _, label in LANGUAGE_LEVEL_CHOICES]
        return Response(levels)
    
class LanguageAPI(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, format=None, *args, **kwargs):
        user_id = self.kwargs.get('userid')
        data = request.data

        try:
            cv = CV.objects.get(user__id=user_id)
        except CV.DoesNotExist:
            return Response({"error": "CV not found for this user."}, status=status.HTTP_404_NOT_FOUND)
        
        serializer = LanguageSerializer(data=data)
        if serializer.is_valid():
            serializer.save(cv=cv)  # assuming Language has a ForeignKey to User
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def get(self, request, format=None, *args, **kwargs):
        user_id = self.kwargs.get('userid')

        try:
            languages = Language.objects.filter(cv__user__id=user_id)
        except Language.DoesNotExist:
            return Response({"error": "Language not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = LanguageSerializer(languages, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request, format=None, *args, **kwargs):
        language_id = self.kwargs.get('languageid')

        try:
            language = Language.objects.get(pk=language_id)
        except Language.DoesNotExist:
            return Response({'error': 'Language not found'}, status=status.HTTP_404_NOT_FOUND)

        serializer = LanguageSerializer(language, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, format=None, *args, **kwargs):
        language_id = self.kwargs.get('languageid')
        print("DELETE request for language_id =", language_id)

        try:
            language = Language.objects.get(pk=language_id)
            language.delete()
            return Response({'message': 'Language deleted successfully.'}, status=status.HTTP_204_NO_CONTENT)
        except Language.DoesNotExist:
            return Response({'error': 'Language not found'}, status=status.HTTP_404_NOT_FOUND)
        


class SkillAPI(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, format=None, *args, **kwargs):
        user_id = self.kwargs.get('userid')
        data = request.data

        try:
            cv = CV.objects.get(user__id=user_id)
        except CV.DoesNotExist:
            return Response({"error": "CV not found for this user."}, status=status.HTTP_404_NOT_FOUND)
        
        serializer = SkillSerializer(data=data)
        if serializer.is_valid():
            serializer.save(cv=cv)  # assuming Skill has a ForeignKey to User
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def get(self, request, format=None, *args, **kwargs):
        user_id = self.kwargs.get('userid')

        try:
            skills = Skill.objects.filter(cv__user__id=user_id)
        except Skill.DoesNotExist:
            return Response({"error": "Skill not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = SkillSerializer(skills, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request, format=None, *args, **kwargs):
        skill_id = self.kwargs.get('skillid')

        try:
            skill = Skill.objects.get(pk=skill_id)
        except Skill.DoesNotExist:
            return Response({'error': 'Skill not found'}, status=status.HTTP_404_NOT_FOUND)

        serializer = SkillSerializer(skill, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, format=None, *args, **kwargs):
        skill_id = self.kwargs.get('skillid')
        print("DELETE request for skill_id =", skill_id)

        try:
            skill = Skill.objects.get(pk=skill_id)
            skill.delete()
            return Response({'message': 'Skill deleted successfully.'}, status=status.HTTP_204_NO_CONTENT)
        except Skill.DoesNotExist:
            return Response({'error': 'Skill not found'}, status=status.HTTP_404_NOT_FOUND)